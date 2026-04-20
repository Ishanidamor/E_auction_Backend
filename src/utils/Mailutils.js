const nodemailer = require("nodemailer");
require("dotenv").config();

// Make the function accept HTML content dynamically
const mailSend = async (to, subject, htmlContent) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"E-Auction" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: htmlContent,
    });

    console.log("Email sent:", info.response);

  } catch (error) {
    console.log("Email Error:", error.message);
  }
};

module.exports = mailSend;