import express from "express";
import bodyParser from "body-parser";
import methodOverride from "method-override";

// initalize app with express, set to port 3000
const app = express();
const port = 3000;

// middleware initalizations
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

// in-memory "database" for posts using an array
let posts = [];
let idCounter = 1;    // first post will get id number 1

/* === Routing === */
// displaying the blog page
app.get("/", (req, res) => {
  const sortedPosts = [...posts].sort((a, b) => b.lastModified - a.lastModified);     // sort the list using the last modified value
  res.render("index", { posts: sortedPosts });                                        // render the list in this order
});

// display the new blog page
app.get("/posts/new", (req, res) => {
  res.render("new");
});

// create a new blog post using user data
app.post("/posts", (req, res) => {
  const { title, content, author } = req.body;
  const now = new Date();
  posts.push({
    // base post fields
    id: idCounter++,    // use postfix so that it will use the value first before incrementing
    title,
    content,
    author: author || "Anonymous",    // set author data to Anonymous if no author data is input
    date: now.toLocaleString(),

    // update fields, used whenever the post is updated
    updatedBy: null,
    updatedAt: null,
    lastModified: Date.now()
  });
  res.redirect("/");
});

// load in the edit page with the requested post
app.get("/posts/:id/edit", (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (!post) return res.status(404).send("Post not found");
  res.render("edit", { post });
});

// update blog post using edit data
app.put("/posts/:id", (req, res) => {
  const { title, content, author } = req.body;
  const post = posts.find(p => p.id == req.params.id);
  if (!post) return res.status(404).send("Post not found");

  // update content with new contents
  post.title = title;
  post.content = content;

  // update autor and mark dates
  post.updatedBy = author;
  post.updatedAt = new Date().toLocaleString();
  post.lastModified = Date.now();
  res.redirect("/");
});

// delete selected blog post
app.delete("/posts/:id", (req, res) => {
  posts = posts.filter(p => p.id != req.params.id);
  res.redirect("/");
});

// start app console output
app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});