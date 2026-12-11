# Rules

- ブラウザ起動とテストでは `AGENTS.md` の default プロファイルではなく専用の Chrome プロファイルを使う.
- 本番成果物に影響する変更は push だけで完了とせず, リリースまたはデプロイと本番検証まで行う. テスト要件とリリース手順の正本は `docs/guide.md` とし, ここへ複製しない.
- 学習指標と KPI の定義は `sync/src/learning-store.js`, 共有バリデーションは `contracts/api.mjs` を正本とし, consumer へ複製しない. 破壊的 API 変更時は新 API version を設け, client と server を協調更新する.
- 静的ファイルは Cloudflare Workers Static Assets で Worker を起動せず配信し, 動的 API のみ Worker へ通す.
- 本番の observability, 永続ログ, tracing は無効とし, 障害調査時のみ real-time tail を使う.
- 通常操作は 1 アクションにつき Worker リクエスト 1 回, Durable Object RPC 1 回を基本とし, ポーリングや不要な Cron を避ける.
- Durable Object SQL はインデックス付きの point または range クエリと日次集計行を使い, リクエストごとの全件スキャンを避ける. インデックスは書き込みと容量を消費するため, 実クエリに必要なものだけ追加する.