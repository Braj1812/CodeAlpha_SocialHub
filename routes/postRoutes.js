const express = require("express");

const router = express.Router();

const Post = require("../models/Post");
const Comment = require("../models/Comment");

const auth = require("../middleware/auth");
const upload = require("../config/multer");

/*
|--------------------------------------------------------------------------
| Create Post Page
|--------------------------------------------------------------------------
*/

router.get("/create-post", auth, (req, res) => {
  res.render("createPost");
});

/*
|--------------------------------------------------------------------------
| Create Post
|--------------------------------------------------------------------------
*/

router.post(
  "/create-post",
  auth,
  upload.single("image"),
  async (req, res) => {
    try {

      const { caption } = req.body;

      let image = "";

      if (req.file) {
        image = req.file.filename;
      }

      await Post.create({
        user: req.session.userId,
        caption,
        image,
      });

      res.redirect("/feed");

    } catch (error) {
      console.error(error);
      res.send("Post Creation Failed");
    }
  }
);

/*
|--------------------------------------------------------------------------
| Like / Unlike Post
|--------------------------------------------------------------------------
*/

router.post("/like/:id", auth, async (req, res) => {
  try {

    const post = await Post.findById(
      req.params.id
    );

    if (!post) {
      return res.redirect("/feed");
    }

    const alreadyLiked =
      post.likes.includes(
        req.session.userId
      );

    if (alreadyLiked) {

      post.likes = post.likes.filter(
        like =>
          like.toString() !==
          req.session.userId
      );

    } else {

      post.likes.push(
        req.session.userId
      );

    }

    await post.save();

    res.redirect("/feed");

  } catch (error) {
    console.error(error);
    res.redirect("/feed");
  }
});

/*
|--------------------------------------------------------------------------
| Add Comment
|--------------------------------------------------------------------------
*/

router.post(
  "/comment/:id",
  auth,
  async (req, res) => {

    try {

      const { text } = req.body;

      const comment =
        await Comment.create({
          user: req.session.userId,
          post: req.params.id,
          text,
        });

      const post =
        await Post.findById(
          req.params.id
        );

      post.comments.push(
        comment._id
      );

      await post.save();

      res.redirect("/feed");

    } catch (error) {
      console.error(error);
      res.redirect("/feed");
    }

  }
);



/*
|--------------------------------------------------------------------------
| Delete Post
|--------------------------------------------------------------------------
*/

router.post("/delete-post/:id", auth, async (req, res) => {
  try {

    const post = await Post.findById(
      req.params.id
    );

    if (!post) {
      return res.redirect("/feed");
    }

    if (
      post.user.toString() !==
      req.session.userId
    ) {
      return res.redirect("/feed");
    }

    await Post.findByIdAndDelete(
      req.params.id
    );

    res.redirect("/feed");

  } catch (error) {
    console.error(error);
    res.redirect("/feed");
  }
});



/*
|--------------------------------------------------------------------------
| Edit Post Page
|--------------------------------------------------------------------------
*/

router.get(
  "/edit-post/:id",
  auth,
  async (req, res) => {

    try {

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.redirect("/feed");
      }

      if (
        post.user.toString() !==
        req.session.userId
      ) {
        return res.redirect("/feed");
      }

      res.render("editPost", {
        post,
      });

    } catch (error) {
      console.error(error);
      res.redirect("/feed");
    }
  }
);




/*
|--------------------------------------------------------------------------
| Update Post
|--------------------------------------------------------------------------
*/

router.post(
  "/edit-post/:id",
  auth,
  async (req, res) => {

    try {

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.redirect("/feed");
      }

      if (
        post.user.toString() !==
        req.session.userId
      ) {
        return res.redirect("/feed");
      }

      post.caption =
        req.body.caption;

      await post.save();

      res.redirect("/feed");

    } catch (error) {
      console.error(error);
      res.redirect("/feed");
    }
  }
);





/*
|--------------------------------------------------------------------------
| Delete Comment
|--------------------------------------------------------------------------
*/

router.post(
  "/delete-comment/:id",
  auth,
  async (req, res) => {

    try {

      const comment =
        await Comment.findById(
          req.params.id
        );

      if (!comment) {
        return res.redirect("/feed");
      }

      if (
        comment.user.toString() !==
        req.session.userId
      ) {
        return res.redirect("/feed");
      }

      await Comment.findByIdAndDelete(
        req.params.id
      );

      await Post.updateMany(
        {},
        {
          $pull: {
            comments: req.params.id
          }
        }
      );

      res.redirect("/feed");

    } catch (error) {
      console.error(error);
      res.redirect("/feed");
    }

  }
);

module.exports = router;