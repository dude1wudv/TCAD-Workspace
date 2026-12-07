# 服务器展示入口

`https://tcad.xjtu.shop/desk/` 使用受邀账号访问。页面、静态资源与 API 共用 HTTPS 鉴权，匿名请求返回 `401`。Caddy 在科研站点导入 `desk.caddy`，从 `/srv/dram-see-desk/current` 读取页面、Material 组件、脱敏波形及依赖许可证。展示入口与状态页、仿真目录及运行队列独立。

## 只读 API

| 路径（相对 `/desk/`） | 方法 | 响应 |
|---|---|---|
| `api/v1/catalog` | GET、HEAD | 保留 `version`、`mode`、`archive_ids`、`datasets`、`models`、`prediction_enabled`，新增 `archives`。每项包含 `archive_id`、`device`、`stored_state`、`source`、`href`。安装 AL 审查快照时增加 `evidence` 数组，条目包含 `evidence_id`、`schema`、`href`。`datasets` 和 `models` 仍为空数组。 |
| `api/v1/archives/WHR-01` | GET、HEAD | 返回 `version`、`archive_id`、`device: "D2"`、`stored_state: "b0"`、`source: "zero"`、`evidence_kind: "archived_diagnostic"`、`read_point`、`protocol_href`、`waveform_href`。 |
| `api/v1/archives/WHR-01/protocol` | GET、HEAD | 返回 `version`、`archive_id`、`events`。每个事件包含 `time_ns` 和 `operation`。 |
| `api/v1/archives/WHR-01/waveform` | GET、HEAD | 返回 `version`、`archive_id`、`columns`、`samples`。620 个脱敏保存点按 `time_ns`、`bl_v`、`sn1_v`、`sn2_v` 的列顺序排列。 |
| `api/v1/evidence/r06-al-training` | GET、HEAD | 可选的 82 项 r0.6 AL 开发前审查快照。记录训练所需的匹配证据和待核对项。当前每项的 `development_training_allowed` 和 `statistics_eligible` 均为 `false`。未安装时返回 `404`，目录省略 `evidence`。 |
| `api/v1/predict-r`、`api/v1/predict-f` | POST | 保留 `503` 占位响应，`status` 为 `model_pending`，`prediction` 为 `null`。 |

只读路由的 `GET` 返回 `200` 和 JSON，`HEAD` 返回同样的状态与响应头，无响应体。已知只读路由的其他方法返回 `405`，响应头为 `Allow: GET, HEAD`。通过鉴权的未知 API 路径返回 `404`。

`read_point` 对应 `time_ns: 31.9` 的保存点，包含 `bl_v`、`sn1_v`、`sn2_v`、`reference_v`、`margin_v`，以及 `sample_kind: "saved_point"`。`margin_v` 为 `reference_v - bl_v`。归档仅提供该工况的诊断证据。预测占位响应仅用于接口联调，服务不处理或保存推理输入。真实模型、访问配额和科学准入均就绪后再切换推理后端。

## 首次安装打包

从仓库根目录生成 API 文件。默认从固定路径 `tcad-research-training/research-desk/waveform.js` 生成 WHR-01 归档和目录。

```text
python tcad-research-training/research-desk/server/build_api.py <staging-dir>/api-v1
```

需要 AL 审查快照时，使用 predictor 提供的脱敏导出。生成器校验 `tcad-r06-al-training-evidence-v1`、`development_preflight` 范围、字段结构和 82 个唯一 AL 案例。打包时只使用生成的 API 文件，私有源快照留在原处。

```text
python tcad-research-training/research-desk/server/build_api.py <staging-dir>/api-v1 --al-training-evidence <export.json>
```

将生成文件与 `desk.caddy`、`dist/` 下的展示文件一起打包。首次安装前，从 staging 根目录把以下 API 相对路径列入 `SHA256SUMS`。

- `api-v1/catalog.json`
- `api-v1/archives/WHR-01.json`
- `api-v1/archives/WHR-01/protocol.json`
- `api-v1/archives/WHR-01/waveform.json`
- `api-v1/evidence/r06-al-training.json`（仅含 AL 快照的包）

`install-first.sh` 先校验 staging 的 `SHA256SUMS` 和可选快照的目录链接，再将 JSON 安装到 `/srv/dram-see-desk/api-v1`。该目录与 `/srv/dram-see-desk/current` 分开，Caddy 仅为表中列出的只读路径提供对应 JSON。省略快照时，构建和安装分别移除各自目标目录中的同名旧产物。服务器账号 `owner` 的初始凭据仅保存在服务器 root 私有目录，导师使用独立账号，另行发放。
