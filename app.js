const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));

app.get("/sinri", (req, res) => {
  res.render('db2', { data: station });
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));