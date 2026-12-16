import mongoose from "mongoose";

export const jsonTransform = {
  transform(document, result) {
    result.id = result._id.toString();
    delete result._id;
    delete result.__v;
    return result;
  }
};

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    code: { type: String, required: true, trim: true, uppercase: true, unique: true }
  }, { timestamps: true, toJSON: jsonTransform }
);

export default mongoose.model("Course", courseSchema);