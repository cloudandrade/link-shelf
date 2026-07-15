import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const GroupSchema = new Schema(
  {
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export type GroupDocument = InferSchemaType<typeof GroupSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Group = models.Group || model("Group", GroupSchema);
