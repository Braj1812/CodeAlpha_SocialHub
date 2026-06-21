const express = require("express");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Post = require("../models/Post");

const auth = require("../middleware/auth");
const upload = require("../config/multer");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Home Page
|--------------------------------------------------------------------------
*/

router.get("/", (req, res) => {
  res.render("home");
});

/*
|--------------------------------------------------------------------------
| Register Page
|--------------------------------------------------------------------------
*/

router.get("/register", (req, res) => {
  res.render("register");
});

/*
|--------------------------------------------------------------------------
| Login Page
|--------------------------------------------------------------------------
*/

router.get("/login", (req, res) => {
  res.render("login");
});

/*
|--------------------------------------------------------------------------
| Register User
|--------------------------------------------------------------------------
*/

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.send("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.redirect("/login");

  } catch (error) {
    console.error(error);
    res.send("Registration Failed");
  }
});

/*
|--------------------------------------------------------------------------
| Login User
|--------------------------------------------------------------------------
*/

router.post("/login", async (req, res) => {
  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.send("User not found");
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.send("Invalid Password");
    }

    req.session.userId = user._id;
    req.session.username = user.username;

    res.redirect("/feed");

  } catch (error) {
    console.error(error);
    res.send("Login Failed");
  }
});

/*
|--------------------------------------------------------------------------
| Feed Page
|--------------------------------------------------------------------------
*/

router.get("/feed", auth, async (req, res) => {
  try {

    const posts = await Post.find()
      .populate("user")
      .populate({
        path: "comments",
        populate: {
          path: "user",
        },
      })
      .sort({ createdAt: -1 });

    res.render("feed", {
      username: req.session.username,
      posts,
      sessionUserId: req.session.userId,
    });

  } catch (error) {
    console.error(error);
    res.redirect("/");
  }
});

/*
|--------------------------------------------------------------------------
| Profile Page
|--------------------------------------------------------------------------
*/

router.get("/profile", auth, async (req, res) => {
  try {

    const user = await User.findById(
      req.session.userId
    );

    const userPosts = await Post.find({
      user: req.session.userId,
    }).sort({ createdAt: -1 });

    res.render("profile", {
      user,
      userPosts,
    });

  } catch (error) {
    console.error(error);
    res.redirect("/feed");
  }
});

/*
|--------------------------------------------------------------------------
| Users Page
|--------------------------------------------------------------------------
*/

router.get("/users", auth, async (req, res) => {
  try {

    const search = req.query.search || "";

    const users = await User.find({
      _id: { $ne: req.session.userId },
      username: {
        $regex: search,
        $options: "i"
      }
    });

    const currentUser =
      await User.findById(
        req.session.userId
      );

    res.render("users", {
      users,
      currentUser,
      search
    });

  } catch (error) {
    console.error(error);
    res.redirect("/feed");
  }
});

/*
|--------------------------------------------------------------------------
| Follow / Unfollow User
|--------------------------------------------------------------------------
*/

router.post("/follow/:id", auth, async (req, res) => {
  try {

    const currentUser = await User.findById(
      req.session.userId
    );

    const targetUser = await User.findById(
      req.params.id
    );

    if (!targetUser) {
      return res.redirect("/users");
    }

    const isFollowing =
      currentUser.following.some(
        id =>
          id.toString() ===
          targetUser._id.toString()
      );

    if (isFollowing) {

      currentUser.following =
        currentUser.following.filter(
          id =>
            id.toString() !==
            targetUser._id.toString()
        );

      targetUser.followers =
        targetUser.followers.filter(
          id =>
            id.toString() !==
            currentUser._id.toString()
        );

    } else {

      currentUser.following.push(
        targetUser._id
      );

      targetUser.followers.push(
        currentUser._id
      );

    }

    await currentUser.save();
    await targetUser.save();

    res.redirect("/users");

  } catch (error) {
    console.error(error);
    res.redirect("/users");
  }
});

/*
|--------------------------------------------------------------------------
| Edit Profile Page
|--------------------------------------------------------------------------
*/

router.get("/edit-profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);

    res.render("editProfile", {
      user,
    });

  } catch (error) {
    console.error(error);
    res.redirect("/profile");
  }
});

/*
|--------------------------------------------------------------------------
| Update Profile
|--------------------------------------------------------------------------
*/

router.post(
  "/edit-profile",
  auth,
  upload.single("profilePic"),
  async (req, res) => {

    try {

      const user = await User.findById(
        req.session.userId
      );

      user.bio = req.body.bio;

      if (req.file) {
        user.profilePic = req.file.filename;
      }

      await user.save();

      res.redirect("/profile");

    } catch (error) {
      console.error(error);
      res.redirect("/profile");
    }
  }
);
/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/

router.get("/logout", (req, res) => {

  req.session.destroy(() => {
    res.redirect("/login");
  });

});

module.exports = router;