# JOCRAFT2 の構成と依存関係

## 配布と初期化

`index.html` と `src/` を同じ相対配置で公開する。GitHub Pages の `/nisekura/` 配下に対応し、ルート絶対パスやビルドは不要。ローカルでもディレクトリごと取得する。CSS は head、通常の同期 script は UI の後に置く。各ファイルは関数を定義し、最後のインラインスクリプトが依存物を渡す。初期化順を変える async は使わない。

| 場所 | 責務と受け渡し |
| --- | --- |
| index.html | UI、ブロック定義、ゲーム状態、初期化、各システムの更新・描画・保存の順序 |
| src/game.css | HUD、パネル、端末と向き別のレイアウト |
| src/album.js | 写真の切り取り、RGB444の符号化、プレビュー、壁面用の色の並びと保存データの検証。検証関数は createSaveCodec に渡す |
| src/save-codec.js | ワールド種別・ID定義・上限を受け、検証、整合性確認、符号化を提供。ストレージには触れない |
| src/terrain-noise.js | seed から乱数・ノイズ関数を生成。順列表を内部に持つ。同じ関数を lodWorkerSource に展開 |
| src/exhibits.js | 展示テーマ、生き物の移動と給餌時の動作、柵や水槽の形状。既存の生き物モデルを表示するための姿勢を更新 |
| src/roads.js | 道路区画の検証、信号の位相、車体の衝突・駐車判定、車と道路の形状。地形の参照と描画関数は呼び出し側が渡す |
| src/atlas.js | 8×8区画の計算・発見記録とお気に入りの検証・地形図とマーカーの描画。index.html が初回表示時に地形の高さを128×128点で分割取得し、移動先を確認する |
| src/regions.js | 地形13〜17の地方配置、地形の補間、植生・表面色と集落・雪柱の形状。createRegions を遠景 Worker にも渡す |
| src/bus.js | 直線道路と交差点を幅優先で探索し、各停留所までの最短経路を返す。バス停と車体の形状も定義。乗降・運賃・住民との連携は index.html の busTick と busPickup が担当 |
| src/waterpark.js | スライダーの軌道・加速とプール・噴水の形状。描画用の関数と時刻を受け取り、DOM やセーブには触れない |
| src/chunks.js | チャンク数と読込済み集合から未生成キューと描画可能な半径を求める |
| src/collision.js | get、partBoxes、寸法、分類表を使い身体と部品の衝突・レイ交差を判定 |
| src/shaders.js | 海面と霧の値を受けて GLSL を構築。コンパイルとリソース寿命は initRenderer 側 |
| src/input.js | 長押しボタンごとの pointerId と解放。画面遷移時は clearInput で全解除 |
| src/effects.js | 効果音の音程とタイミング。sfx 側が音量、AudioContext、ノイズ資源を管理 |
| tests/ | HTML の script 順と CSS を読む補助、VM 起動、旧版フィクスチャ |
| ルートの *.cjs、.github/workflows/ | 検証と CI。配布時に実行しない |
| docs/ | 仕様、検証記録、地形ハッシュ、比較画像 |

新しい分離先は DOM と共有状態への直接参照を避け、必要な値と関数だけ受け取る。src 同士の相互読み込みはない。スクリプトを追加したら tests/assets.cjs の読込規則と実ブラウザの両方で確認する。

## 更新経路

- 読込はブロック定義 → セーブ検証 → シード・地形フラグ確定 → 生成計画と差分復元 → スポーン・座標復元 → 描画初期化 → 設定復元 → frame。入力とイベントの登録も同じスクリプトに残る。
- frame はプレイ中に update、raceTick、animateWorld、advanceDay を呼ぶ。乗り物やドラゴンの騎乗中は専用の移動処理に分岐する。タイトル表示、撮影、バックグラウンドは更新条件が異なる。
- 採掘・設置・範囲編集は edit / editMany → set → compactEdit → 隣接メッシュ更新。水源・回路・ピストン、看板、たいまつ、扉、農地の関連情報も確認する。地形キャッシュ破棄後も変更差分は残す。
- 近景は streamChunks が生成・解放し、完全なリングを描画する。遠景は四分木、Worker とフォールバックで同じ地形を生成する。GPU バッファを削除し、コンテキスト復旧時に再構築する。描画順はステンシル有無で変わる。
- 戦闘は形状判定、敵 AI、投射物、ダメージ、遺跡の進行に依存。自然発生、手動配置、魚群、ペット、ドラゴンは復元条件が異なる。ペットを通常の生き物一括削除に含めない。
- climateTick と advanceDay が天候と季節を進め、雨は農地に影響する。牧畜・釣りの生産物は調理と経済へ渡る。住民はベッド、料理は配膳台、宝探しは宝箱の差分を参照する。レースはコースと記録を保存する。鉄道・馬・ボート・遊具の乗車状態と復帰位置は個別に検証する。
- 通常・平坦・星の世界は別のキーを使う。異世界移動、リセット、バックアップの交換はページ遷移と保存イベントが競合し得る。詳細は SAVE_SYSTEM.md を参照。

## 検証手順

Node 24 でリポジトリ直下から実行する。VM は WebGL とストレージを模擬する。check.cjs の先頭を多くの個別テストが利用するため、区切りコメントと boot の変更には全件実行が必要。

```bash
set -e
node check.cjs
for file in *-check.cjs *perf.cjs; do
  case "$file" in *browser-check.cjs) continue ;; esac
  node "$file"
done
```

ブラウザ検証は開発環境にのみ Playwright を導入する。既存の画像を上書きするため、比較用の別作業ツリーで実行する。

```bash
npm install --no-save --no-package-lock playwright@1.62.1
npx playwright install --with-deps chromium
export CHROMIUM_PATH="$(node -p "require('playwright').chromium.executablePath()")"
for file in *browser-check.cjs; do node "$file" || exit 1; done
```

browser-check と slab-browser-check は自動フレームを止めて手動描画する。live-browser-check は本番 HTML のフレームをそのまま走らせる。いずれも独立した Chromium の疑似オリジンを使用する。soak-check は30分相当を加速し、実時間や実機の発熱は測らない。制約と既知の問題は [保守記録](MAINTENANCE.md) にある。

## 大陸ワールドの生成と描画

`?wide=1` は通常の生成処理を使う独立した地形 v12。星と平坦の指定を優先する。1辺256チャンク、中心2048、高さ192。海峡の東に南北に延びる高地を height4 で追加し、同じ関数を遠景 Worker に渡す。滝や渓谷などの配置候補を広げ、遺跡の上限は36。絶景の探索は行ごとに処理を分け、最初に東の高地の展望地点を選ぶ。

近景の半径、遠景の分割条件と描画距離は既存の画質設定に従う。遠景の頂点は1マスを8単位として符号付き16ビットに格納する。外周の海は幅4096の正の端が32768にならないよう、中心を原点にして両端を±16384に収め、描画時に平行移動する。

`continent-check.cjs` は地形ハッシュ、端の高所での編集、複数の遠景タイルの Worker 一致、海の頂点と復旧を確認する。`continent-browser-check.cjs` はタッチ操作での往復と絶景移動を確認する。

## 三地方の大陸

地形13〜17で createRegions を初期化する。地方の外縁をシード由来のノイズで曲げ、132マスの幅で周辺の標高へ補間する。中心付近は大渓谷・遺跡・洞窟入口の候補から除く。集落と雪柱には同じ直方体の一覧を用い、近景はチャンク境界で切って配置し、遠景は各直方体の起点を含むタイルが描画する。地図は地形と同じ境界を参照する。

`regions-check.cjs` で地形ハッシュと近景のブロック、Worker と代替経路の遠景バイト列、各保存枠、帰還と天候を確認する。`regions-browser-check.cjs` はタッチ操作と再読込を検証する。

## 六地方の大陸

地形14では createRegions の第3引数を true にし、火山・熱帯雨林・南国諸島を追加する。近景と遠景 Worker に同じ設定を渡し、神殿やヤシの形状も共有する。火口は既存ブロックの表面色を変え、近くで噴煙と火の粉を描く。自動天候では熱帯雨林の中心で雨が降り、手動天候があればそちらを優先する。

`node six-check.cjs` で地形ハッシュ、遠景 Worker との一致、天候、移動、保存分離を検証する。Playwright の `node six-browser-check.cjs` でタイトルからの起動、地図のタッチ操作、WebGL、再読み込みを検証する。

## 九地方の大陸

地形15では createRegions の第3・第4引数をともに true にする。巨木の森・湿地帯・サバンナを末尾に追加し、従来の地名の順序を維持する。橋、木道、東屋、枝分かれした木の形状は近景・遠景で共有する。サバンナの草地と岩肌は地形の座標に基づいて着色する。

`node nine-check.cjs` で地形ハッシュ、橋と木道の床と頭上、遠景 Worker、天候、移動、帰還、保存分離を検証する。`node nine-browser-check.cjs` は Playwright でタイトル、地図のタッチ操作、WebGL、再読み込みを確認する。

## 十二地方の大陸

地形16では createRegions に six・nine・twelve をすべて true で渡す。既存9地域の後ろに巨大キノコの森・水晶の洞窟・天空の浮遊島を追加する。キノコの傘と浮遊島は直方体を積層する。洞窟は岩の壁と天井を置き、中央の通路と天窓を空ける。近景・遠景 Worker で同じ形状を使う。

`node twelve-check.cjs` で地形ハッシュ、洞窟の通路、浮遊島と橋、遠景 Worker、移動、帰還、保存分離を検証する。`node twelve-browser-check.cjs` は Playwright でタイトル、世界地図、WebGL、再読み込みを確認する。

## 冒険の大陸

地形17のみ createRegions の quest を有効にし、サバンナの東側を整地して城・廃墟・宝箱を生成する。近景と遠景 Worker で同じ形状を共有する。王家の宝箱は既存の宝箱の開封処理を利用し、座標によって初回の追加報酬を判定する。

地形16・17では atlasVisit の64区画の重複判定より先に地方のスタンプを判定する。全12ビットがそろった瞬間にコインを付与し、記念花火は既存の lightSky で打ち上げる。

`node quest-check.cjs` で城の地形ハッシュ、遠景、通路、宝箱、報酬、保存と帰還を検証する。`node quest-browser-check.cjs` は Playwright でタイトル、地図、城への移動、スタンプ、記念花火、再読み込みを確認する。
