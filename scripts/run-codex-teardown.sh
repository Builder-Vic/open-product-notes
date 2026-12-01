#!/usr/bin/env bash
set -euo pipefail

# AI 产品经理源码级深度拆解 · Codex 批量运行脚本
# 适配本机 codex-cli 0.145.0 (`codex exec`)
#
# 用法示例：
#   1) 拆解单个本地仓库：
#      ./scripts/run-codex-teardown.sh /path/to/some-repo
#   2) 拆解单个 GitHub 仓库（自动浅克隆）：
#      ./scripts/run-codex-teardown.sh owner/repo
#   3) 锚定自家参考项目（代码目录或 PRD 文件），输出定制改造映射：
#      ./scripts/run-codex-teardown.sh owner/repo --my-product /path/to/your-product
#   4) 批量拆解清单（每行一个本地路径或 owner/repo，支持 # 注释）+ 并行 + 横向对比总表：
#      ./scripts/run-codex-teardown.sh --batch repos.txt --jobs 2 --compare
#   5) 仅基于已有 public/reports/ 生成跨仓库横向对比总表：
#      ./scripts/run-codex-teardown.sh --compare-only

KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AGENTS_DOC="$KIT_DIR/AGENTS.md"
BENCHMARK_DOC="$KIT_DIR/benchmark/t3code-product-benchmark.html"
WORK_DIR="$KIT_DIR/work"
REPORTS_DIR="$KIT_DIR/public/reports"
LOGS_DIR="$KIT_DIR/logs"

MY_PRODUCT=""
BATCH_FILE=""
MODEL=""
JOBS=1
DO_COMPARE=0
COMPARE_ONLY=0
TARGETS=()

usage() {
  sed -n '3,20p' "$0"
  exit 1
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --my-product)
      MY_PRODUCT="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
      shift 2
      ;;
    --batch)
      BATCH_FILE="$2"
      shift 2
      ;;
    --model|-m)
      MODEL="$2"
      shift 2
      ;;
    --jobs|-j)
      JOBS="$2"
      shift 2
      ;;
    --compare)
      DO_COMPARE=1
      shift
      ;;
    --compare-only)
      COMPARE_ONLY=1
      DO_COMPARE=1
      shift
      ;;
    -h|--help)
      usage
      ;;
    *)
      TARGETS+=("$1")
      shift
      ;;
  esac
done

mkdir -p "$WORK_DIR/repos" "$REPORTS_DIR" "$LOGS_DIR"

if [[ -n "$BATCH_FILE" ]]; then
  while IFS= read -r line || [[ -n "$line" ]]; do
    trimmed="$(echo "$line" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
    [[ -z "$trimmed" || "$trimmed" == \#* ]] && continue
    TARGETS+=("$trimmed")
  done < "$BATCH_FILE"
fi

if [[ "$COMPARE_ONLY" -eq 0 && "${#TARGETS[@]}" -eq 0 ]]; then
  echo "错误：请提供至少一个本地仓库路径、GitHub owner/repo 或 --batch <文件>" >&2
  usage
fi

resolve_target() {
  local raw="$1"
  if [[ -d "$raw" ]]; then
    local abs_dir
    abs_dir="$(cd "$raw" && pwd)"
    local name
    name="$(basename "$abs_dir")"
    echo "${name}|${abs_dir}"
    return 0
  fi

  if [[ "$raw" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
    local slug_safe="${raw//\//__}"
    local dest="$WORK_DIR/repos/$slug_safe"
    if [[ ! -d "$dest" ]]; then
      echo "[clone] 正在拉取 https://github.com/${raw}.git -> $dest" >&2
      git clone --depth 1 "https://github.com/${raw}.git" "$dest" >&2
    else
      echo "[clone] 复用已存在本地目录：$dest" >&2
    fi
    echo "${slug_safe}|${dest}"
    return 0
  fi

  echo "错误：无法识别目标 '$raw'（需为已存在目录或 GitHub owner/repo）" >&2
  return 1
}

run_one_repo() {
  local name="$1"
  local repo_dir="$2"
  local out_file="$REPORTS_DIR/${name}-product-teardown.html"
  local log_file="$LOGS_DIR/${name}.log"
  local summary_file="$LOGS_DIR/${name}.last-message.txt"

  local my_product_block=""
  local extra_dirs=(--add-dir "$KIT_DIR" --add-dir "$REPORTS_DIR")
  if [[ -n "$MY_PRODUCT" ]]; then
    if [[ -d "$MY_PRODUCT" ]]; then
      extra_dirs+=(--add-dir "$MY_PRODUCT")
    else
      extra_dirs+=(--add-dir "$(dirname "$MY_PRODUCT")")
    fi
    my_product_block="
5. 我方参考项目锚点（MY_PRODUCT_REF）：\`${MY_PRODUCT}\`
   - 请同步阅读我方参考项目的产品文档/代码，在第 06 章之后专门增加《对照我方项目的差异分析与改造映射》（逐项对比、原型改造建议、MVP 切分与验收标准）。"
  fi

  local prompt
  prompt=$(cat <<EOF
请严格按照以下规范，站在 **AI 产品经理视角** 对当前工作目录的开源仓库（项目名：${name}）进行深度产品拆解，并将最终**单文件可交互 HTML 报告**直接写入：\`${out_file}\`。

执行前必须先阅读三份参考文件：
1. 完整产品拆解技能（65% 产品功能交互与隐藏规则 + 35% 定位/涨星/竞品/商业）：\`${KIT_DIR}/skills/pm-repo-teardown/SKILL.md\`
2. 产品经理专用图表设计手册（融合 archify + diagram-design，严禁画开发类图）：\`${KIT_DIR}/skills/pm-repo-teardown/references/pm-diagram-system.md\`
3. 质量密度与 Editorial Research Memo 视觉标杆 HTML：\`${BENCHMARK_DOC}\`

核心要求：
4. 深度通读仓库文档、设置项、交互流程、Prompt/Skill 与源码来还原真实产品细节，但**输出必须 100% 是产品语言，严禁堆砌后端类名、锁机制或源码行号**。
5. 按项目类型输出 **3–4 张产品经理一眼看懂的高质量原生 SVG 图**（应用类必出：产品服务蓝图 + 左步骤右联动高亮图 + Star 增长曲线；Skill/工作流类必出：信息流转与加工图 + 执行步骤联动图 + 质检门禁回路图），严格遵守 0 阴影、1px 细边、正交折线、≤9 节点、文字带遮罩不压线。
6. 尽量结合 GitHub 公开数据（Star/Fork/发版/Issue/社区口碑，拿不到则诚实标明缺口），讲清「差异化在哪」和「为什么能拿到这么多星」。
7. 完整沿用标杆 HTML 的编辑研报视觉令牌（左侧吸顶目录、实时关键词搜索、亮暗主题切换、0 系统 Emoji、离线单文件可看）。${my_product_block}

完成后，自查 \`${out_file}\` 确保 0 系统 Emoji、0 开发黑话、SVG 图无斜线压字、JS 语法正确，最后回复总结本产品的 3 个最核心产品发现。
EOF
)

  local model_args=()
  if [[ -n "$MODEL" ]]; then
    model_args=(-m "$MODEL")
  fi

  echo "[start] ${name} -> ${out_file} (log: ${log_file})"
  codex exec \
    -C "$repo_dir" \
    "${extra_dirs[@]}" \
    "${model_args[@]}" \
    -s workspace-write \
    --skip-git-repo-check \
    -o "$summary_file" \
    "$prompt" > "$log_file" 2>&1

  if [[ -s "$out_file" ]]; then
    echo "[done]  ${name} -> ${out_file}"
  else
    echo "[warn]  ${name} 结束但未检测到输出文件 ${out_file}，请查看 ${log_file}" >&2
    return 1
  fi
}

run_compare() {
  local compare_file="$REPORTS_DIR/00-跨仓库横向对比总表.html"
  local log_file="$LOGS_DIR/00-compare.log"
  local summary_file="$LOGS_DIR/00-compare.last-message.txt"

  local report_count
  report_count=$(find "$REPORTS_DIR" -maxdepth 1 -name '*-product-teardown.html' | wc -l | tr -d ' ')
  if [[ "$report_count" -lt 2 ]]; then
    echo "[compare] 当前 reports/ 下仅有 ${report_count} 份单仓 HTML 报告（至少需要 2 份），跳过横向对比。"
    return 0
  fi

  local my_product_note=""
  local extra_dirs=(--add-dir "$KIT_DIR")
  if [[ -n "$MY_PRODUCT" ]]; then
    if [[ -d "$MY_PRODUCT" ]]; then
      extra_dirs+=(--add-dir "$MY_PRODUCT")
    else
      extra_dirs+=(--add-dir "$(dirname "$MY_PRODUCT")")
    fi
    my_product_note="并结合我方参考项目 \`${MY_PRODUCT}\`，排出最值得优先吸收的 Top 10 产品改造清单（P0/P1/P2）。"
  fi

  local prompt
  prompt=$(cat <<EOF
请通读 \`${REPORTS_DIR}\` 目录下所有 \`*-product-teardown.html\` 单仓产品拆解报告，沿用标杆 \`${BENCHMARK_DOC}\` 的 Editorial Research Memo 设计令牌与 0 Emoji 规范，产出一份单文件可交互《跨项目 AI 产品横向对比与借鉴总表》HTML，写入 \`${compare_file}\`。

必须包含：
1. 全景产品能力与差异化对比矩阵（定位、涨星核心驱动、核心交互范式、权限与安全边界、商业模式）；
2. 跨项目收敛出的「好产品共性规律」（至少 5 条，附真实项目对照）；
3. 各项目最具辨识度的「杀手级交互设计」与适用场景；
4. 高频踩坑与避坑清单（产品信任、隐私、上手门槛等反面教材）；
5. 可直接画进原型的 Top 10 借鉴清单（来源项目、为什么有效、怎么落到原型与 PRD）。${my_product_note}
EOF
)

  local model_args=()
  if [[ -n "$MODEL" ]]; then
    model_args=(-m "$MODEL")
  fi

  echo "[compare] 正在汇总 ${report_count} 份报告 -> ${compare_file}"
  codex exec \
    -C "$REPORTS_DIR" \
    "${extra_dirs[@]}" \
    "${model_args[@]}" \
    -s workspace-write \
    --skip-git-repo-check \
    -o "$summary_file" \
    "$prompt" > "$log_file" 2>&1
  echo "[done]    横向对比总表 -> ${compare_file}"
}

if [[ "$COMPARE_ONLY" -eq 0 ]]; then
  RESOLVED=()
  for t in "${TARGETS[@]}"; do
    RESOLVED+=("$(resolve_target "$t")")
  done

  if [[ "$JOBS" -le 1 ]]; then
    for item in "${RESOLVED[@]}"; do
      IFS='|' read -r rname rdir <<< "$item"
      run_one_repo "$rname" "$rdir"
    done
  else
    pids=()
    for item in "${RESOLVED[@]}"; do
      IFS='|' read -r rname rdir <<< "$item"
      run_one_repo "$rname" "$rdir" &
      pids+=($!)
      while [[ "$(jobs -rp | wc -l | tr -d ' ')" -ge "$JOBS" ]]; do
        sleep 2
      done
    done
    for pid in "${pids[@]}"; do
      wait "$pid"
    done
  fi
fi

if [[ "$DO_COMPARE" -eq 1 ]]; then
  run_compare
fi
