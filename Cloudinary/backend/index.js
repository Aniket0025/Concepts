import express from "express"
import multer from "multer";
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { v2 as cloudinary } from 'cloudinary';


const app = express();
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

cloudinary.config({
    cloud_name: "dsye331tb",
    api_key: "224598879879753",
    api_secret: "hgxxOD-wqIq7BQZhbv6527zBi24",
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'Learn',
        format: async (req, file) => 'png', // supports promises as well
        public_id: (req, file) => file.filename + '-' + Date.now,
    },
});

const upload = multer({ storage: storage, limits: { fileSize: 5 * 1024 * 1024 } });

app.post("/upload", upload.single("file"), (req, res) => {
    res.send(req.file)
    res.send("File uploaded successfully")
});


app.listen(3000, () => {
    console.log("Server is running on PORT 3000")
})