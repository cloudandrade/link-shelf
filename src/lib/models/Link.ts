import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const LinkSchema = new Schema(
  {
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    groupId: {
      type: String,
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 280,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export type LinkDocument = InferSchemaType<typeof LinkSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Link = models.Link || model("Link", LinkSchema);
