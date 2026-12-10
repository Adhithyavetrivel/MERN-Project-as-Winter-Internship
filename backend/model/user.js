import mongoose from "mongoose";
import bcrypt from "bcryptjs";

function omitPassword(doc, value) {
  delete value.password;
  return value;
}

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
    maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/u
  },
  organization: { type: String, trim: true, default: "", maxlength: 150 },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ["member", "employee", "manager", "admin"], default: "employee", required: true },
  active: { type: Boolean, default: true },
  profileImage: {
    type: new mongoose.Schema({
      secure_url: { type: String, required: true },
      public_id: { type: String, required: true }
    }, { _id: false }),
    default: null
  }
}, {
  timestamps: true,
  toJSON: { transform: omitPassword },
  toObject: { transform: omitPassword }
});

userSchema.pre("save", async function () {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 12);
});

export default mongoose.model("User", userSchema);
