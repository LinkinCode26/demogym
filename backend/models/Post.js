import mongoose from "mongoose";

/**
 * Muro de comunidad. Los socios publican con su perfil;
 * el admin puede publicar "a nombre del gimnasio".
 */
const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true },
    asGym: { type: Boolean, default: false }, // true = publicado a nombre del gimnasio
    content: { type: String, required: true, maxlength: 500 },
    imageUrl: { type: String, default: "" },
    claps: { type: Number, default: 0 },
    clappedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
