//URL Shortening Service
//Build a URL  Shortening service using Express and MongoDB
//POST/shortURL Accept a long URL and return a shortend URL
//GET/:shortid Redirect to the original URL  and increment access Count 
//PATCH/:shortId Allow updating the long URL or access Count

const express = require("express");
const mongoose = require("mongoose");
const shortid = require("shortid");

const app = express();
app.use(express.json());


mongoose.connect("mongodb://127.0.0.1:27017/urlshort")
    .then(() => console.log("DB Connected"));


const urlSchema = new mongoose.Schema({
    longUrl: String,
    shortId: String,
    count: { type: Number, default: 0 }
});

const URL = mongoose.model("URL", urlSchema);


app.post("/shortURL", async(req, res) => {
    const { longUrl } = req.body;

    const newURL = await URL.create({
        longUrl,
        shortId: shortid.generate()
    });

    res.json({ shortUrl: `http://localhost:3000/${newURL.shortId}` });
});


app.get("/:shortId", async(req, res) => {
    const data = await URL.findOneAndUpdate({ shortId: req.params.shortId }, { $inc: { count: 1 } }, { new: true });

    if (!data) return res.send("Not found");

    res.redirect(data.longUrl);
});


app.patch("/:shortId", async(req, res) => {
    const updated = await URL.findOneAndUpdate({ shortId: req.params.shortId },
        req.body, { new: true }
    );

    res.json(updated);
});


app.listen(3000, () => console.log("Server running on port 3000"));