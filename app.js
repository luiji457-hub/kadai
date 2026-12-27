"use strict";

const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 初期データ（山管理アプリケーション）
// ==========================================
let mountains = [
  {
    id: 1,
    name: "富士山",
    elevation: 3776,
    location: "山梨県・静岡県",
    difficulty: "中級",
    estimated_time: "約10時間"
  },
  {
    id: 2,
    name: "高尾山",
    elevation: 599,
    location: "東京都",
    difficulty: "初級",
    estimated_time: "約3時間"
  },
  {
    id: 3,
    name: "槍ヶ岳",
    elevation: 3180,
    location: "長野県・岐阜県",
    difficulty: "上級",
    estimated_time: "約16時間"
  }
];
let nextMountainId = 4;

// ==========================================
// 共通：トップページ
// ==========================================
app.get("/", (req, res) => {
  res.redirect("/public/index.html");
});

// ==========================================
// 山管理アプリケーション（/yama）
// ==========================================

// 一覧表示
app.get("/yama", (req, res) => {
  res.render("yama", { data: mountains });
});

// 新規登録フォームへリダイレクト（※ /:number より先に書く）
app.get("/yama/create", (req, res) => {
  res.redirect("/public/yama_new.html");
});

// 新規登録処理
app.post("/yama", (req, res) => {
  const newMountain = {
    id: nextMountainId++,
    name: req.body.name,
    elevation: Number(req.body.elevation),
    location: req.body.location,
    difficulty: req.body.difficulty,
    estimated_time: req.body.estimated_time
  };
  mountains.push(newMountain);
  res.redirect("/yama");
});

// 編集フォーム表示
app.get("/yama/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = mountains[number];
  if (!detail) {
    return res.redirect("/yama");
  }
  res.render("yama_edit", { id: number, data: detail });
});

// 更新処理
app.post("/yama/update/:number", (req, res) => {
  const number = Number(req.params.number);
  if (mountains[number]) {
    mountains[number].name = req.body.name;
    mountains[number].elevation = Number(req.body.elevation);
    mountains[number].location = req.body.location;
    mountains[number].difficulty = req.body.difficulty;
    mountains[number].estimated_time = req.body.estimated_time;
  }
  res.redirect("/yama");
});

// 削除確認画面表示
app.get("/yama/delete_confirm/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = mountains[number];
  if (!detail) {
    return res.redirect("/yama");
  }
  res.render("yama_delete", { id: number, data: detail });
});

// 削除処理
app.post("/yama/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (mountains[number]) {
    mountains.splice(number, 1);
  }
  res.redirect("/yama");
});

// 詳細表示（※ パスパラメータは固定パスより後に書く）
app.get("/yama/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = mountains[number];
  if (!detail) {
    return res.redirect("/yama");
  }
  res.render("yama_detail", { id: number, data: detail });
});

// ==========================================
// ここに「山岳用語テスト（/sangaku）」を追記予定
// ==========================================

let terms = [
  {
    id: 1,
    term: "ケルン",
    meaning: "道標や記念のために登山道脇などに円錐状に積み上げられた石の山。"
  },
  {
    id: 2,
    term: "ザイル",
    meaning: "クライミングや沢登りなどで安全確保のために使用する登山用ロープ。"
  },
  {
    id: 3,
    term: "コル",
    meaning: "尾根と尾根の間の低くくぼんだ場所。鞍部（あんぶ）とも呼ばれる。"
  },
  {
    id: 4,
    term: "ガレ場",
    meaning: "崩れた岩や石が積み重なっていて、足元が不安定な斜面や道。"
  },
  {
    id: 5,
    term: "ビバーク",
    meaning: "天候悪化や日没などの緊急時に、予定外に山中で野営すること。"
  }
];
let nextTermId = 6;

// ==========================================
// 山岳用語テストアプリケーション（/sangaku）
// ==========================================

// 一覧表示
app.get("/sangaku", (req, res) => {
  res.render("sangaku", { data: terms });
});

// 新規登録フォームへリダイレクト（※ /:number より先に書く）
app.get("/sangaku/create", (req, res) => {
  res.redirect("/public/sangaku_new.html");
});

// 新規登録処理
app.post("/sangaku", (req, res) => {
  const newTerm = {
    id: nextTermId++,
    term: req.body.term,
    meaning: req.body.meaning
  };
  terms.push(newTerm);
  res.redirect("/sangaku");
});

// テスト出題（※ /:number より先に書く）
app.get("/sangaku/test", (req, res) => {
  if (terms.length === 0) {
    return res.redirect("/sangaku");
  }

  let correct = Number(req.query.correct);
  let total = Number(req.query.total);
  if (Number.isNaN(correct)) correct = 0;
  if (Number.isNaN(total)) total = 0;

  // 正解の用語インデックスをランダムに1件選ぶ
  const correct_index = Math.floor(Math.random() * terms.length);

  // 正解以外のインデックス一覧を作ってシャッフルし、最大3件を追加する
  let otherIndexes = [];
  for (let i = 0; i < terms.length; i++) {
    if (i !== correct_index) {
      otherIndexes.push(i);
    }
  }
  for (let i = otherIndexes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = otherIndexes[i];
    otherIndexes[i] = otherIndexes[j];
    otherIndexes[j] = tmp;
  }

  // 正解1件＋ダミー最大3件で選択肢配列を作成し、並び順をシャッフルする
  let choiceIndexes = [correct_index].concat(otherIndexes.slice(0, 3));
  for (let i = choiceIndexes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = choiceIndexes[i];
    choiceIndexes[i] = choiceIndexes[j];
    choiceIndexes[j] = tmp;
  }

  let choices = [];
  for (let idx of choiceIndexes) {
    choices.push({ index: idx, term: terms[idx].term });
  }

  res.render("sangaku_test", {
    question: terms[correct_index].meaning,
    choices: choices,
    correct_index: correct_index,
    correct: correct,
    total: total
  });
});

// テスト採点・結果表示
app.post("/sangaku/test/result", (req, res) => {
  const answer = Number(req.body.answer);
  const correct_index = Number(req.body.correct_index);
  let correct = Number(req.body.correct);
  let total = Number(req.body.total);
  if (Number.isNaN(correct)) correct = 0;
  if (Number.isNaN(total)) total = 0;

  if (!terms[correct_index] || !terms[answer]) {
    return res.redirect("/sangaku/test");
  }

  total += 1;
  const isCorrect = answer === correct_index;
  if (isCorrect) {
    correct += 1;
  }

  res.render("sangaku_result", {
    isCorrect: isCorrect,
    correctTerm: terms[correct_index],
    selectedTerm: terms[answer],
    correct_index: correct_index,
    correct: correct,
    total: total
  });
});

// 編集フォーム表示
app.get("/sangaku/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = terms[number];
  if (!detail) {
    return res.redirect("/sangaku");
  }
  res.render("sangaku_edit", { id: number, data: detail });
});

// 更新処理
app.post("/sangaku/update/:number", (req, res) => {
  const number = Number(req.params.number);
  if (terms[number]) {
    terms[number].term = req.body.term;
    terms[number].meaning = req.body.meaning;
  }
  res.redirect("/sangaku");
});

// 削除確認画面表示
app.get("/sangaku/delete_confirm/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = terms[number];
  if (!detail) {
    return res.redirect("/sangaku");
  }
  res.render("sangaku_delete", { id: number, data: detail });
});

// 削除処理
app.post("/sangaku/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (terms[number]) {
    terms.splice(number, 1);
  }
  res.redirect("/sangaku");
});

// 詳細表示（※ パスパラメータは固定パスより後に書く）
app.get("/sangaku/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = terms[number];
  if (!detail) {
    return res.redirect("/sangaku");
  }
  res.render("sangaku_detail", { id: number, data: detail });
});

// ==========================================
// ここに「料理シミュレーション（/ryouri）」を追記予定
// ==========================================
let recipes = [
  {
    id: 1,
    name: "カレーライス",
    ingredients: "玉ねぎ，にんじん，じゃがいも，豚肉，カレールー，水",
    steps: [
      "野菜を切る",
      "豚肉を切る",
      "鍋で具材を炒める",
      "水を加えて煮込む",
      "カレールーを溶かす"
    ]
  },
  {
    id: 2,
    name: "目玉焼き",
    ingredients: "卵，サラダ油，塩，こしょう",
    steps: [
      "フライパンにサラダ油を引いて温める",
      "卵を割り入れる",
      "フタをして弱火で蒸し焼きにする",
      "塩・こしょうを振って皿に盛る"
    ]
  }
];
let nextRecipeId = 3;

// step1〜step10の入力値から空欄を除いた配列を作る共通関数
function extractSteps(body) {
  let steps = [];
  for (let i = 1; i <= 10; i++) {
    const val = body["step" + i];
    if (val && val.trim() !== "") {
      steps.push(val.trim());
    }
  }
  return steps;
}

// ==========================================
// 料理シミュレーションアプリケーション（/ryouri）
// ==========================================

// 一覧表示
app.get("/ryouri", (req, res) => {
  res.render("ryouri", { data: recipes });
});

// 新規登録フォームへリダイレクト（※ /:number より先に書く）
app.get("/ryouri/create", (req, res) => {
  res.redirect("/public/ryouri_new.html");
});

// 新規登録処理
app.post("/ryouri", (req, res) => {
  const newRecipe = {
    id: nextRecipeId++,
    name: req.body.name,
    ingredients: req.body.ingredients,
    steps: extractSteps(req.body)
  };
  recipes.push(newRecipe);
  res.redirect("/ryouri");
});

// シミュレーションする料理の選択画面（※ /:number より先に書く）
app.get("/ryouri/simulate", (req, res) => {
  res.render("ryouri_select", { data: recipes });
});

// シミュレーション実行画面（工程選択）
app.get("/ryouri/simulate/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = recipes[number];
  if (!detail || detail.steps.length === 0) {
    return res.redirect("/ryouri");
  }

  let step = Number(req.query.step);
  if (Number.isNaN(step) || step < 0 || step >= detail.steps.length) {
    step = 0;
  }

  // steps配列をコピーしてランダムにシャッフルする
  let choices = detail.steps.slice();
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = choices[i];
    choices[i] = choices[j];
    choices[j] = tmp;
  }

  res.render("ryouri_simulate", {
    id: number,
    data: detail,
    currentStep: step,
    choices: choices
  });
});

// シミュレーション判定処理
app.post("/ryouri/simulate/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = recipes[number];
  if (!detail) {
    return res.redirect("/ryouri");
  }

  const step = Number(req.body.step);
  const selected_step = req.body.selected_step;

  if (Number.isNaN(step) || step < 0 || step >= detail.steps.length) {
    return res.redirect("/ryouri/simulate/" + number);
  }

  // 正解の工程と比較する
  if (selected_step === detail.steps[step]) {
    if (step + 1 < detail.steps.length) {
      // 次の工程へリダイレクト
      return res.redirect("/ryouri/simulate/" + number + "?step=" + (step + 1));
    } else {
      // 全工程クリア
      return res.render("ryouri_clear", { id: number, data: detail });
    }
  } else {
    // 不正解
    return res.render("ryouri_miss", {
      id: number,
      data: detail,
      step: step,
      selected_step: selected_step
    });
  }
});

// 編集フォーム表示
app.get("/ryouri/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = recipes[number];
  if (!detail) {
    return res.redirect("/ryouri");
  }
  res.render("ryouri_edit", { id: number, data: detail });
});

// 更新処理
app.post("/ryouri/update/:number", (req, res) => {
  const number = Number(req.params.number);
  if (recipes[number]) {
    recipes[number].name = req.body.name;
    recipes[number].ingredients = req.body.ingredients;
    recipes[number].steps = extractSteps(req.body);
  }
  res.redirect("/ryouri");
});

// 削除確認画面表示
app.get("/ryouri/delete_confirm/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = recipes[number];
  if (!detail) {
    return res.redirect("/ryouri");
  }
  res.render("ryouri_delete", { id: number, data: detail });
});

// 削除処理
app.post("/ryouri/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (recipes[number]) {
    recipes.splice(number, 1);
  }
  res.redirect("/ryouri");
});

// 詳細表示（※ パスパラメータは固定パスより後に書く）
app.get("/ryouri/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = recipes[number];
  if (!detail) {
    return res.redirect("/ryouri");
  }
  res.render("ryouri_detail", { id: number, data: detail });
});


app.listen(8080, () => {
  console.log("kadaiシステム起動: http://localhost:8080/");
});