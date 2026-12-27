# kadaiシステムの仕様書

本システムの概要，HTTPメソッドとリソース名一覧，データ構造及びリソース名ごとの機能の詳細を示した仕様書である．
本仕様書では，本システムを開発者向け，管理者向け，利用者向けの3部構成で本システムを示す．
kadaiシステムとは本システムの名前である．


## 概要

本システムでは，山岳用語テスト，料理シュミレーター，心理テストの機能をもったシステムを開発した．

##  HTTPメソッドとリソース名一覧



次に，表示・フォームと実際の処理の二つで分けたHTTPメソッドとリソース名を表で示す．

###　表示・フォーム

機能|method|リソース名
-|-|-
トップページ（共通）|get|/public/index.html
一覧表示|get|/yama
新規登録|get|/yama/create
詳細表示|get|/yama/:number
編集・更新|get|/yama/edit/:number
削除|get|/yama/delete_confirm/:number


### 実際の処理

機能|method|リソース名
-|-|-
トップページ（共通）|get|/public/index.html
一覧表示|get|/yama
新規登録|post|/yama
詳細表示|get|/yama/:number
編集・更新|post|/yama/update/:number
削除|post|/yama/delete/:number



## データ構造

サーバ側の配列変数'mountains'に，以下のオブジェクトを格納して管理する．

項目名|型|内容|入力例
|-|-|-|-|
id|数値|山ID（自動採番）|1
name|文字列|山名|"富士山"
elevation|数値|標高(m)|3776
lacation|文字列|所在地|"山梨県・静岡県"
difficulty|文字列|難易度|"中級"
estimated_time|文字列|推定登山完了時間|"約10時間"

# ページ遷移図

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

## リソース名ごとの機能の詳細

### GET /（共通）

res.redirect('/public/index.html') を実行し，３つのあプリケーションへのリンクを掲載したトップページを表示する．

### GET /yama

配列'mountains'を渡し，views/yama.ejsをres.renderする．

画面には山名（name）のみを一覧表示し，各山名から /yama/:number へ遷移する．
各行に削除リンク（/yama/delete_confirm/:number），画面内に新規追加リンク（/yama/create）とトップページへ戻るリンクを配置する．

### GET /yama/create

静的ファイル/public/yama_new.htmlへres.redirectする。

入力フォームはname（text），elevation（number），location（text），difficulty（textまたはradio），estimated_time（text）を持ち，method="POST"で/yamaへ送信する．
一覧・トップへ戻るリンクを配置する．

### POST /yama

req.bodyから各項目を取得し，elevationをNumber()で数値変換する．
新しいidを採番してmountains.push()で配列へ追加後，/yamaへres.redirectする．


### GET /yama/:number

パスパラメータreq.params.numberでmountains[number]を取得し，{id:number, data:detail}を渡してviews/yama_detail.ejsをres.renderする．

山名・標高・所在地・難易度・推定登山完了時間を表形式で表示し，「編集（/yama/edit/:number）」「削除（/yama/delete_confirm/:number）」「追加（/yama/create）」「一覧に戻る（/yama）」「トップへ戻る（/）」リンクを配置する．

### GET /yama/edit/:number

req.params.numberで対象データを取得し，{id:number,data:detail}を渡して views/yama_edit.ejsをres.renderする．
既存値をvalueに設定したフォーム（送信先：POST /yama/update/<%= id %>）を表示する．

### POST /yama/update/:number

req.params.numberとreq.bodyの各項目を受け取り，mountains[number]の各プロパティを上書き更新したあと，/yamaへres.redirectする．


### GET /yama/delete_confirm/:number

req.params.numberで対象データを取得し，views/yama_delete.ejsをres.render する．
削除対象の山名等を表示し，「削除する」ボタン（送信先:POST /yama/delete/<%= id %>）と「キャンセル（/yama へ戻る）」リンクを配置する．

### POST /yama/delete/:number

req.params.numberの位置の要素をmountains.splice(number, 1)で削除し，/yama へres.redirectする．

