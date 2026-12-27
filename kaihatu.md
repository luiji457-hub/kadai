# kadaiシステムの開発者向け仕様書


本仕様書は，本システムを開発者向けに説明したものである．
kadaiシステムとは本システムの名前である．
本システムでは，山岳用語テスト，料理シミュレーション，山管理システムの機能をもったアプリケーションを開発した．
次に，各アプリケーションの概要，HTTPメソッドとリソース名一覧，データ構造，ページ遷移，リソース名ごとの機能の詳細を示す．


## 山管理アプリケーション


### 概要

山の基本情報（山名・標高・所在地・難易度・推定登山完了時間）を一覧表示・詳細表示・新規登録・編集・削除（CRUD）できるWebアプリケーションである．


###  HTTPメソッドとリソース名一覧



次に，表示・フォームと実際の処理の二つで分けたHTTPメソッドとリソース名を表で示す．

#### 表示・フォーム

機能|method|リソース名
-|-|-
トップページ（共通）|get|/public/index.html
一覧表示|get|/yama
新規登録|get|/yama/create
詳細表示|get|/yama/:number
編集・更新|get|/yama/edit/:number
削除|get|/yama/delete_confirm/:number


#### 実際の処理

機能|method|リソース名
-|-|-
トップページ（共通）|get|/public/index.html
一覧表示|get|/yama
新規登録|post|/yama
詳細表示|get|/yama/:number
編集・更新|post|/yama/update/:number
削除|post|/yama/delete/:number



### データ構造

サーバ側の配列変数'mountains'に，以下のオブジェクトを格納して管理する．

項目名|型|内容|入力例
|-|-|-|-|
id|数値|山ID（自動採番）|1
name|文字列|山名|"富士山"
elevation|数値|標高(m)|3776
location|文字列|所在地|"山梨県・静岡県"
difficulty|文字列|難易度|"中級"
estimated_time|文字列|推定登山完了時間|"約10時間"

### ページ遷移

```mermaid
stateDiagram-v2
[*] --> /public/index.html : GET /（リダイレクト）
  /public/index.html --> /yama : 「山の管理」リンクをクリック
  /yama --> /yama/create : 「追加」リンクをクリック
  /yama/create --> /public/yama_new.html : リダイレクト
  /public/yama_new.html --> POST_/yama : 登録ボタンを送信
  POST_/yama --> /yama : リダイレクト

  /yama --> /yama/:number : 山名をクリック
  /yama/:number --> /yama/edit/:number : 「編集」リンクをクリック
  /yama/:number --> /yama/create : 「追加」リンクをクリック
  /yama/edit/:number --> POST_/yama/update/:number : 更新ボタンを送信
  POST_/yama/update/:number --> /yama : リダイレクト

  /yama --> /yama/delete_confirm/:number : 各行の「削除」リンクをクリック
  /yama/:number --> /yama/delete_confirm/:number : 「削除」リンクをクリック
  /yama/delete_confirm/:number --> POST_/yama/delete/:number : 削除確定ボタンを送信
  POST_/yama/delete/:number --> /yama : リダイレクト
  /yama/delete_confirm/:number --> /yama : 「キャンセル」リンクをクリック
```

### リソース名ごとの機能の詳細

#### GET /（共通）

res.redirect('/public/index.html') を実行し，3つのアプリケーションへのリンクを掲載したトップページを表示する．

#### GET /yama

配列'mountains'を渡し，views/yama.ejsをres.renderする．

画面には山名（name）のみを一覧表示し，各山名から /yama/:number へ遷移する．
各行に削除リンク（/yama/delete_confirm/:number），画面内に新規追加リンク（/yama/create）とトップページへ戻るリンクを配置する．

#### GET /yama/create

静的ファイル/public/yama_new.htmlへres.redirectする．

入力フォームはname（text），elevation（number），location（text），difficulty（textまたはradio），estimated_time（text）を持ち，method="POST"で/yamaへ送信する．
一覧・トップへ戻るリンクを配置する．

#### POST /yama

req.bodyから各項目を取得し，elevationをNumber()で数値変換する．
新しいidを採番してmountains.push()で配列へ追加後，/yamaへres.redirectする．


#### GET /yama/:number

パスパラメータreq.params.numberでmountains[number]を取得し，{id:number, data:detail}を渡してviews/yama_detail.ejsをres.renderする．

山名・標高・所在地・難易度・推定登山完了時間を表形式で表示し，「編集（/yama/edit/:number）」「削除（/yama/delete_confirm/:number）」「追加（/yama/create）」「一覧に戻る（/yama）」「トップへ戻る（/）」リンクを配置する．

#### GET /yama/edit/:number

req.params.numberで対象データを取得し，{id:number,data:detail}を渡して views/yama_edit.ejsをres.renderする．
既存値をvalueに設定したフォーム（送信先：POST /yama/update/<%= id %>）を表示する．

#### POST /yama/update/:number

req.params.numberとreq.bodyの各項目を受け取り，mountains[number]の各プロパティを上書き更新したあと，/yamaへres.redirectする．


#### GET /yama/delete_confirm/:number

req.params.numberで対象データを取得し，views/yama_delete.ejsをres.render する．
削除対象の山名等を表示し，「削除する」ボタン（送信先:POST /yama/delete/<%= id %>）と「キャンセル（/yama へ戻る）」リンクを配置する．

#### POST /yama/delete/:number

req.params.numberの位置の要素をmountains.splice(number, 1)で削除し，/yama へres.redirectする．


## 山岳用語テストアプリケーション

### 概要

登山・山岳に関する用語とその意味・解説を一覧表示・詳細表示・新規登録・編集・削除（CRUD）でき，さらに登録されている用語データをもとに4択の選択式テストを受験できるWebアプリケーションである．

CRUD操作のリソース名とページ遷移は山管理システムおよび料理シミュレーションシステムと統一している．一方で，本システムはランダム出題と採点結果・正解数カウント表示を行う必要があるため，固有機能として/sangaku/testおよび/sangaku/test/resultのルートを追加している．

### HTTPメソッドとリソース名一覧

次に，表示・フォームと実際の処理の二つで分けたHTTPメソッドとリソース名を表で示す．なお，GET /sangaku/createおよびGET /sangaku/testはGET /sangaku/:numberよりも先に定義する．


#### 表示・フォーム

機能|method|リソース名
-|-|-
一覧表示|get|/sangaku
新規登録|get|/sangaku/create
詳細表示|get|/sangaku/:number
編集・更新|get|/sangaku/edit/:number
削除|get|/sangaku/delete_confirm/:number
テスト出題（固有）|get|/sangaku/test

#### 実際の処理

機能|method|リソース名
-|-|-
一覧表示|get|/sangaku
新規登録|post|/sangaku
詳細表示|get|/sangaku/:number
編集・更新|post|/sangaku/update/:number
削除|post|/sangaku/delete/:number
テスト採点(固有)|post|/sangaku/test/result

### データ構造

サーバ側の配列変数termsに，以下のオブジェクトを格納して管理する．
4択テストを初回から実行できるよう，初期データとして4件以上を登録しておく．

項目名|型|内容|入力例
-|-|-|-
id|数値|用語ID(自動採番)|1
term|文字列|山岳用語|"ケルン"
meaning|文字列|意味・解説|"道標や記念のために登山道脇などに円錐状に積み上げられた石の山．"

また，テスト機能で受け渡すフォームおよびクエリパラメータを以下に示す．

タイミング|パラメータ名|受け渡し方法|型|内容
-|-|-|-|-
問題表示時|correct|req.query|数値|これまでの正解数(未指定時は0)
問題表示時|total|req.query|数値|これまでの回答数(未指定時は0)
解答送信時|answer|radio(req.body)|数値|ユーザが選択した用語の配列インデックス
解答送信時|correct_index|hidden(req.body)|数値|正解となる用語の配列インデックス
解答送信時|correct|hidden(req.body)|数値|回答前の正解数
解答送信時|total|hidden(req.body)|数値|回答前の回答数

### ページ遷移

```mermaid
stateDiagram-v2
  [*] --> /public/index.html : GET /（リダイレクト）
  /public/index.html --> /sangaku : 「山岳用語テスト」リンクをクリック

  /sangaku --> /sangaku/create : 「追加」リンクをクリック
  /sangaku/create --> /public/sangaku_new.html : リダイレクト
  /public/sangaku_new.html --> POST_/sangaku : 登録ボタンを送信
  POST_/sangaku --> /sangaku : リダイレクト

  /sangaku --> /sangaku/:number : 用語名をクリック
  /sangaku/:number --> /sangaku/edit/:number : 「編集」リンクをクリック
  /sangaku/:number --> /sangaku/create : 「追加」リンクをクリック
  /sangaku/edit/:number --> POST_/sangaku/update/:number : 更新ボタンを送信
  POST_/sangaku/update/:number --> /sangaku : リダイレクト

  /sangaku --> /sangaku/delete_confirm/:number : 各行の「削除」リンクをクリック
  /sangaku/:number --> /sangaku/delete_confirm/:number : 「削除」リンクをクリック
  /sangaku/delete_confirm/:number --> POST_/sangaku/delete/:number : 削除確定ボタンを送信
  POST_/sangaku/delete/:number --> /sangaku : リダイレクト
  /sangaku/delete_confirm/:number --> /sangaku : 「キャンセル」リンクをクリック

  /sangaku --> /sangaku/test : 「テストを始める」リンクをクリック
  /sangaku/test --> POST_/sangaku/test/result : 選択肢を選んで送信
  POST_/sangaku/test/result --> /sangaku/test : 「テストに戻る（次の問題へ）」リンクをクリック
  POST_/sangaku/test/result --> /sangaku/:number : 「この用語の詳細を見る」リンクをクリック
  POST_/sangaku/test/result --> /sangaku : 「用語一覧へ戻る」リンクをクリック
```

### リソース名ごとの機能の詳細

#### GET /sangaku

配列termsを渡し，views/sangaku.ejsをres.renderする．

画面には山岳用語（term）のみを一覧表示し，各用語名から/sangaku/:numberへ遷移する．
各行に削除リンク（/sangaku/delete_confirm/:number），画面内に新規追加リンク（/sangaku/create），テストを始めるリンク（/sangaku/test），トップページへ戻るリンク（/）を配置する．

#### GET /sangaku/create

静的ファイル/public/sangaku_new.htmlへres.redirectする．

入力フォームはterm（text）およびmeaning（textまたはtextarea）を持ち，method="POST"で/sangakuへ送信する．
一覧・トップへ戻るリンクを配置する．

#### POST /sangaku

req.bodyからtermとmeaningを取得する．
新しいidを採番してterms.push()で配列へ追加後，/sangakuへres.redirectする．

#### GET /sangaku/:number

パスパラメータreq.params.numberでterms[number]を取得し，{id: number, data: detail}を渡してviews/sangaku_detail.ejsをres.renderする．

用語名と意味・解説を表形式で表示し，「編集（/sangaku/edit/:number）」「削除（/sangaku/delete_confirm/:number）」「追加（/sangaku/create）」「テストに挑戦する（/sangaku/test）」「一覧に戻る（/sangaku）」「トップへ戻る（/）」リンクを配置する．

#### GET /sangaku/edit/:number

req.params.numberで対象データを取得し，{id: number, data: detail}を渡してviews/sangaku_edit.ejsをres.renderする．
既存値を設定したフォーム（送信先：POST /sangaku/update/<%= id %>）を表示する．

#### POST /sangaku/update/:number

req.params.numberとreq.bodyの各項目を受け取り，terms[number]のtermおよびmeaningを上書き更新したあと，/sangakuへres.redirectする．

####  GET /sangaku/delete_confirm/:number

req.params.numberで対象データを取得し，views/sangaku_delete.ejsをres.renderする．
削除対象の用語名等を表示し，「削除する」ボタン（送信先：POST /sangaku/delete/<%= id %>）と「キャンセル（/sangakuへ戻る）」リンクを配置する．

#### POST /sangaku/delete/:number

req.params.numberの位置の要素をterms.splice(number, 1)で削除し，/sangakuへres.redirectする．

#### GET /sangaku/test

クエリパラメータreq.query.correctおよびreq.query.totalを受け取る（未指定または数値でない場合は0とする）．

配列termsからランダムに1件を正解（correct_index）として選び，重複しない他の用語から最大3件をランダムに加えて計4件の選択肢を作成し，ランダムに並び替える（登録件数が4件未満の場合は登録全件を選択肢とする）．
正解用語のmeaningを問題文とし，選択肢リスト・correct_index・correct・totalを渡してviews/sangaku_test.ejsをres.renderする．

フォームには4択のラジオボタン（name="answer"，required），hiddenのcorrect_index・correct・total，送信ボタン（送信先：POST /sangaku/test/result）を配置し，現在の正解数および一覧・トップへ戻るリンクを表示する．

#### POST /sangaku/test/result

req.bodyからanswer，correct_index，correct，totalを取得し，Number()で数値変換する．

totalに1を加算し，answer === correct_indexであれば「正解」と判定してcorrectにも1を加算する（一致しなければ「不正解」とする）．
正誤結果，正解の用語（terms[correct_index]），選択した用語（terms[answer]），更新後のcorrect・total，correct_indexを渡してviews/sangaku_result.ejsをres.renderする．

結果画面には「この用語の詳細を見る（/sangaku/<%= correct_index %>）」「テストに戻る（次の問題へ：/sangaku/test?correct=<%= correct %>&total=<%= total %>）」「スコアをリセットしてテスト（/sangaku/test）」「一覧へ戻る（/sangaku）」「トップへ戻る（/）」リンクを配置する．

## 料理シミュレーションアプリケーション

### 概要

料理名・必要な食材・順番（カウント）付きの食材準備および調理工程（最大10工程）を一覧表示・詳細表示・新規登録・編集・削除（CRUD）でき，さらに登録された料理の工程を正しい順番通りにラジオボタンで選択していくシミュレーションを実行できるWebアプリケーションである．

CRUD操作のリソース名とページ遷移は山管理システムおよび山岳用語テストシステムと統一している．一方で，本システムは料理を選んで開始する入口と一覧・詳細から直接開始する入口の2通りの開始導線，および工程ごとの正誤判定（次工程への進行／間違い画面／クリア画面）が必要なため，固有機能として/ryouri/simulateおよび/ryouri/simulate/:numberのルートを追加している．

### HTTPメソッドとリソース名一覧

次に，表示・フォームと実際の処理の二つで分けたHTTPメソッドとリソース名を表で示す．なお，GET /ryouri/createおよびGET /ryouri/simulateはGET /ryouri/:numberよりも先に定義する．

#### 表示・フォーム

機能|method|リソース名
-|-|-
一覧表示|get|/ryouri
新規登録|get|/ryouri/create
詳細表示|get|/ryouri/:number
編集・更新|get|/ryouri/edit/:number
削除|get|/ryouri/delete_confirm/:number
料理選択（固有）|get|/ryouri/simulate
シミュレーション実行（固有）|get|/ryouri/simulate/:number

#### 実際の処理

機能|method|リソース名
-|-|-
一覧表示|get|/ryouri
新規登録|post|/ryouri
詳細表示|get|/ryouri/:number
編集・更新|post|/ryouri/update/:number
削除|post|/ryouri/delete/:number
料理選択（固有）|get|/ryouri/simulate
シミュレーション判定（固有）|post|/ryouri/simulate/:number

### データ構造

サーバ側の配列変数recipesに，以下のオブジェクトを格納して管理する．配列stepsのインデックス0がカウント1（1工程目），インデックス1がカウント2（2工程目）に対応する．

項目名|型|内容|入力例
-|-|-|-
id|数値|料理ID（自動採番）|1
name|文字列|料理名|"カレーライス"
ingredients|文字列|必要な食材|"玉ねぎ，にんじん，じゃがいも，豚肉，カレールー，水"
steps|文字列の配列|カウント順(1〜最大10工程)の食材準備・調理工程|["野菜を切る"，"豚肉を切る"，"鍋で具材を炒める"，"水を加えて煮込む"，"カレールーを溶かす"]

また，シミュレーション機能で受け渡すパラメータを以下に示す．

タイミング|パラメータ名|受け渡し方法|型|内容
-|-|-|-|-
工程画面表示時|number|req.params|数値|対象料理の配列インデックス
工程画面表示時|step|req.query|数値|現在の工程インデックス（0始まり，未指定時は0）
選択送信時|step|hidden(req.body)|数値|回答時点の工程インデックス
選択送信時|selected_step|radio(req.body)|文字列|ユーザがラジオボタンで選んだ工程テキスト

### ページ遷移

```mermaid
stateDiagram-v2
  [*] --> /public/index.html : GET /（リダイレクト）
  /public/index.html --> /ryouri : 「料理シミュレーション」リンクをクリック

  /ryouri --> /ryouri/create : 「追加」リンクをクリック
  /ryouri/create --> /public/ryouri_new.html : リダイレクト
  /public/ryouri_new.html --> POST_/ryouri : 登録ボタンを送信
  POST_/ryouri --> /ryouri : リダイレクト

  /ryouri --> /ryouri/:number : 料理名をクリック
  /ryouri/:number --> /ryouri/edit/:number : 「編集」リンクをクリック
  /ryouri/:number --> /ryouri/create : 「追加」リンクをクリック
  /ryouri/edit/:number --> POST_/ryouri/update/:number : 更新ボタンを送信
  POST_/ryouri/update/:number --> /ryouri : リダイレクト

  /ryouri --> /ryouri/delete_confirm/:number : 各行の「削除」リンクをクリック
  /ryouri/:number --> /ryouri/delete_confirm/:number : 「削除」リンクをクリック
  /ryouri/delete_confirm/:number --> POST_/ryouri/delete/:number : 削除確定ボタンを送信
  POST_/ryouri/delete/:number --> /ryouri : リダイレクト
  /ryouri/delete_confirm/:number --> /ryouri : 「キャンセル」リンクをクリック

  /ryouri --> /ryouri/simulate : 「シミュレーション画面へ」リンクをクリック
  /ryouri/simulate --> /ryouri/simulate/:number : 料理を選択して開始
  /ryouri --> /ryouri/simulate/:number : 各行の「作る」リンクをクリック
  /ryouri/:number --> /ryouri/simulate/:number : 「この料理をシミュレート」リンクをクリック

  /ryouri/simulate/:number --> POST_/ryouri/simulate/:number : 工程を選んで送信
  POST_/ryouri/simulate/:number --> /ryouri/simulate/:number : 正解かつ次工程あり（?step=次番号へリダイレクト）
  POST_/ryouri/simulate/:number --> ryouri_clear.ejs : 全工程正解（おめでとう画面表示）
  POST_/ryouri/simulate/:number --> ryouri_miss.ejs : 不正解（間違えました画面表示）
  ryouri_miss.ejs --> /ryouri/simulate/:number : 「前の工程へ戻ってやり直す」リンクをクリック
  ryouri_clear.ejs --> /ryouri/simulate : 「別の料理を作る」リンクをクリック
```

### リソース名ごとの機能の詳細

#### GET /ryouri

配列recipesを渡し，views/ryouri.ejsをres.renderする．

画面には料理名（name）のみを一覧表示し，各料理名から/ryouri/:numberへ遷移する．
各行に削除リンク（/ryouri/delete_confirm/:number）と作るリンク（/ryouri/simulate/:number），画面内に新規追加リンク（/ryouri/create），料理を選んでシミュレーションするリンク（/ryouri/simulate），トップページへ戻るリンク（/）を配置する．

#### GET /ryouri/create

静的ファイル/public/ryouri_new.htmlへres.redirectする．

入力フォームはname（text），ingredients（text），およびカウント1〜10の工程入力欄step1〜step10（text，step1は必須）を持ち，method="POST"で/ryouriへ送信する．
一覧・トップへ戻るリンクを配置する．

#### POST /ryouri

req.bodyからname，ingredients，step1〜step10を取得する．
step1〜step10のうち空文字でない項目だけを順に配列stepsへ格納し，新しいidを採番してrecipes.push()で配列へ追加後，/ryouriへres.redirectする．

#### GET /ryouri/:number

パスパラメータreq.params.numberでrecipes[number]を取得し，{id: number, data: detail}を渡してviews/ryouri_detail.ejsをres.renderする．

料理名，必要な食材，およびカウント番号付き（1, 2, …）の工程一覧を表示し，「編集（/ryouri/edit/:number）」「削除（/ryouri/delete_confirm/:number）」「追加（/ryouri/create）」「この料理をシミュレート（/ryouri/simulate/:number）」「一覧に戻る（/ryouri）」「トップへ戻る（/）」リンクを配置する．

#### GET /ryouri/edit/:number

req.params.numberで対象データを取得し，{id: number, data: detail}を渡してviews/ryouri_edit.ejsをres.renderする．
既存の料理名・食材・stepsの各要素をカウント1〜10の入力欄（step1〜step10）に設定したフォーム（送信先：POST /ryouri/update/<%= id %>）を表示する．

#### POST /ryouri/update/:number

req.params.numberとreq.bodyの各項目を受け取り，step1〜step10から空文字を除いた配列stepsを再構築してrecipes[number]を上書き更新したあと，/ryouriへres.redirectする．

#### GET /ryouri/delete_confirm/:number

req.params.numberで対象データを取得し，views/ryouri_delete.ejsをres.renderする．
削除対象の料理名等を表示し，「削除する」ボタン（送信先：POST /ryouri/delete/<%= id %>）と「キャンセル（/ryouriへ戻る）」リンクを配置する．

#### POST /ryouri/delete/:number

req.params.numberの位置の要素をrecipes.splice(number, 1)で削除し，/ryouriへres.redirectする．

#### GET /ryouri/simulate

配列recipesを渡し，views/ryouri_select.ejsをres.renderする．
登録されている料理名の一覧を表示し，各料理から/ryouri/simulate/:numberへ遷移できるようにする．また，「料理一覧へ戻る（/ryouri）」「トップへ戻る（/）」リンクを配置する．

#### GET /ryouri/simulate/:number

パスパラメータreq.params.numberとクエリパラメータreq.query.step（未指定時は0）を受け取る．

対象料理recipes[number]のsteps配列をコピーしてランダムにシャッフルし，選択肢リストを作成する．
料理データ，id: number，currentStep: step，シャッフル済み選択肢を渡してviews/ryouri_simulate.ejsをres.renderする．

画面には料理名，必要な食材，現在の進捗（例：全5工程中 1工程目），ラジオボタン（name="selected_step"，required），hiddenのstep，送信ボタン（送信先：POST /ryouri/simulate/<%= id %>）を表示する．あわせて「前のページに戻る（1工程目なら/ryouri/simulate，2工程目以降なら?step=<%= currentStep - 1 %>）」「料理一覧へ戻る（/ryouri）」「トップへ戻る（/）」リンクを配置する．

#### POST /ryouri/simulate/:number

req.params.number，req.body.step（Number()で数値変換），req.body.selected_stepを受け取り，正解の工程recipes[number].steps[step]と比較する．

一致し，かつ次の工程がある場合（step + 1 < recipes[number].steps.length）は，/ryouri/simulate/${number}?step=${step + 1}へres.redirectする．
全工程を正しく選択した場合（step + 1 === recipes[number].steps.length）は，料理データを渡してviews/ryouri_clear.ejs（おめでとう画面）をres.renderする．画面には「もう一度作る（/ryouri/simulate/<%= id %>）」「別の料理を選ぶ（/ryouri/simulate）」「料理詳細を見る（/ryouri/<%= id %>）」「料理一覧へ戻る（/ryouri）」「トップへ戻る（/）」リンクを配置する．
一致しなかった場合は，料理データ・id: number・現在のstep・選択した工程を渡してviews/ryouri_miss.ejs（間違えました画面）をres.renderする．画面には「前の工程へ戻ってやり直す（/ryouri/simulate/<%= id %>?step=<%= step %>）」「最初からやり直す（/ryouri/simulate/<%= id %>）」「料理一覧へ戻る（/ryouri）」「トップへ戻る（/）」リンクを配置する．