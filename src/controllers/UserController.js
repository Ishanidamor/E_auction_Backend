const User = require("../Model/UserModel");
const bcrypt = require("bcrypt");
const mailSender = require("../utils/Mailutils");
const jwt = require("jsonwebtoken")
process.env.JWT_SECRET
const secret = process.env.JWT_SECRET;

const registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, confirmPassword, role } = req.body;

    // ✅ Check required fields
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // ✅ Password match check
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    // ✅ Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }


    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    
    // ✅ Create user (DON'T store confirmPassword)
    const savedUser = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role,
    });

    // ✅ Send email
     const welcomeHtml = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9fafb;">
        <div style="max-width: 500px; margin: auto; background: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h2 style="color: #f59e0b;">🎉 Welcome to E-Auction</h2>
          <p>Hello <strong>${savedUser.firstName}</strong>,</p>
          <p>Your account has been created successfully. You can now start exploring auctions and placing bids.</p>
          <a href="http://localhost:3002/"
             style="display: inline-block; margin-top: 15px; padding: 10px 20px; background-color: #f59e0b; color: white; text-decoration: none; border-radius: 20px;">
             Login Now
          </a>
          <p style="margin-top: 20px; font-size: 12px; color: #999;">Thank you for joining us 💛</p>
        </div>
      </div>
    `;

    await mailSender(savedUser.email, "Welcome to E-Auction 🎉", welcomeHtml);


    res.status(201).json({
      message: "User created successfully",
      data: savedUser,
    });

  } catch (err) {
    console.log("Register Error:", err);
    res.status(500).json({
      message: "Error while creating user",
      error: err.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {

    console.log("Login Data:", req.body);
    console.log("JWT SECRET:", process.env.JWT_SECRET);
  const { email, password } = req.body;
const foundUserFromEmail = await User.findOne({
  email: email.toLowerCase(),
});

console.log("User Found:", foundUserFromEmail);

    if (!foundUserFromEmail) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isPasswordMatched = await bcrypt.compare(
      password,
      foundUserFromEmail.password
    );

    if (!isPasswordMatched) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // 🔥 SAFE TOKEN
    const token = jwt.sign(
      {
        id: foundUserFromEmail._id,
        email: foundUserFromEmail.email,
        role: foundUserFromEmail.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    foundUserFromEmail.password = undefined;

    res.status(200).json({
      message: "Login Success",
      token,
      user: foundUserFromEmail,
    });

  } catch (err) {
  console.log("Login Error:", err);

  return res.status(500).json({
    message: "Login failed",
    error: err.message,
  });
}
};

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (err) {
    console.log("Profile Error:", err);
    res.status(500).json({
      message: "Error fetching profile",
    });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
          firstName,
          lastName,
          email,
          displayName,
          phone,
          country,
          timezone,
          bio,
        } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        firstName,
        lastName,
        email,
      },
      { new: true }
    ).select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.log("Update Profile Error:", error);
    res.status(500).json({
      message: "Error updating profile",
    });
  }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email)
    return res.status(400).json({ message: "Email is not provided." });

  try {
    const foundUserFromEmail = await User.findOne({ email });

    if (!foundUserFromEmail) {
      return res.status(404).json({ message: "User not found." });
    }

    // Generate token valid for 7 days
    const token = jwt.sign(
      { id: foundUserFromEmail._id, email: foundUserFromEmail.email },
      secret,
      { expiresIn: "7d" }
    );

    // Reset link
    const url = `http://localhost:5173/resetpassword/${token}`;

    // Email content
    const mailContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9fafb;">
        <div style="max-width: 500px; margin: auto; background: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h2 style="color: #f59e0b;">🔑 Reset Your Password</h2>
          <p style="color: #333; font-size: 14px;">Hello <strong>${foundUserFromEmail.firstName}</strong>,</p>
          <p style="color: #555; font-size: 14px;">
            You requested to reset your password. Click the button below to set a new password.
          </p>
          <a href="${url}"
             style="display: inline-block; margin-top: 15px; padding: 10px 20px; background-color: #f59e0b; color: white; text-decoration: none; border-radius: 20px;">
             Reset Password
          </a>
          <p style="margin-top: 20px; font-size: 12px; color: #999;">
            If you did not request this, please ignore this email.
          </p>
        </div>
      </div>
    `;

    await mailSender(foundUserFromEmail.email, "Reset Password Link", mailContent);

    res.status(200).json({ message: "Reset link has been sent to your email." });
  } catch (err) {
    console.log("Forgot Password Error:", err);
    res.status(500).json({ message: "Server error.", error: err.message });
  }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
  //console.log("BODY:", req.body);
  const { password, token } = req.body;

  if (!password || !token) {
    return res.status(400).json({ message: "Password or token missing." });
  }

  try {
    const decoded = jwt.verify(token, secret);

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.findByIdAndUpdate(decoded.id, { password: hashedPassword });

    res.status(200).json({ message: "Password reset successfully!" });
  } catch (err) {
    console.log("Reset Password Error:", err);
    res.status(500).json({ message: "Server error.", error: err.message });
  }
};

//Logout
const logoutUser = async (req, res) => {
  try {
    // JWT logout is handled on frontend
    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Logout failed",
      error: error.message,
    });
  }
};


//Admin can access this functions 
// ✅ GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching users",
      error: err,
    });
  }
};

// ✅ DELETE USER
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    await User.findByIdAndDelete(id);

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: "Error deleting user",
      error: err,
    });
  }
};

// ✅ TOGGLE STATUS (Active ↔ Suspended)
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.status =
      user.status === "Active" ? "Suspended" : "Active";

    await user.save();

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({
      message: "Error updating status",
      error: err,
    });
  }
};

// ✅ APPROVE SELLER
const approveSeller = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user || user.role !== "seller") {
      return res.status(400).json({
        message: "Invalid seller",
      });
    }

    user.status = "Active";
    await user.save();

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({
      message: "Error approving seller",
      error: err,
    });
  }
};



module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    getAllUsers,
    deleteUser,
    toggleUserStatus,
    approveSeller,
    forgotPassword,
    resetPassword,
    logoutUser
}