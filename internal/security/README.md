# 依存更新と公開

本体と docs-site は Node 24.24.0（npm 11.21.3）で検証する。
リポジトリのルートで次のコマンドを実行する。

```sh
node --test internal/security/test-policy.mjs
node internal/security/check-locks.mjs
npm ci --ignore-scripts
(cd docs-site && npm ci --ignore-scripts)
```

本体と Playground（`docs-site`）はそれぞれのディレクトリに依存パッケージをインストールする。
本体の公開と辞書バンドル生成では `node internal/security/check-locks.mjs --root` を実行し、本体の依存だけをインストールする。
Playground 単独の検証では次のコマンドを使う。画面で使う辞書バンドルは従来どおり本体の `npm run build:docs` で生成する。

```sh
node internal/security/check-locks.mjs --docs-site
(cd docs-site && npm ci --ignore-scripts && npm run typecheck && npm run build)
```

- npm で新しい版を選ぶときは公開から3日（72時間）待つ。各ジョブはインストール前に対象のロックファイルを読み、npm レジストリの公開日時と SHA-512 を照合する。取得できないときは失敗する。パッケージに同梱されたファイルは親の tarball で検証する。
- Dependabot は週次で更新を確認する。セキュリティ更新の PR が3日未満に作られた場合も CI の検査は適用する。期間経過後に Test を再実行する。監査は High 以上で失敗する。
- Test の test と playground が両方成功した後、同じリポジトリから main に向けた Dependabot の署名済み単一コミットで、npm のパッチまたはマイナーと判定できるものだけを squash マージする。更新対象は署名済みメッセージで判定する。間接依存の個々のバージョン差分は分類しない。GitHub Actions とメジャー更新は手動で確認する。
- 自動マージを保留するには Test 完了前に PR を Draft にするか、hold ラベルを付ける。別のチェックが未完了なら、完了後に Merge tested npm updates を再実行する。マージ用ジョブでは PR のコードを実行しない。
- 辞書の生成時は Kotopack のソース ZIP を GitHub から取得し、キャッシュの再利用時も展開前に SHA-256 を照合する。更新時はソースを確認し、`internal/unidic/kotopack.ts` のコミットとハッシュ、Brotli のライセンス表記を一緒に確認する。コンパイルには本体で固定した TypeScript を使う。
- UniDic の更新時は公式 ZIP と展開後の lex.csv を照合して internal/unidic/VERSION と lex.csv.sha256 を一緒に更新する。
- 公開時はタグと package.json の版が一致する場合に限り、テストしたビルドを梱包する。公開ジョブは生成済みの tarball を OIDC で公開する。
