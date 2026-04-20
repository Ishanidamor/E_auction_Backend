const Contact = require("../Model/ContactModel");
const mailSender = require("../utils/Mailutils");

const submitContact = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // ✅ Save in DB
    const contact = await Contact.create({ name, email, message });

    // ✅ Send email to admin
    const adminEmail = "your-email@gmail.com"; // change this

    const html = `
      <h2>New Contact Message</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Message:</strong> ${message}</p>
    `;

    await mailSender(adminEmail, "New Contact Message", html);

    res.status(200).json({
      message: "Message sent successfully",
      data: contact,
    });
  } catch (err) {
    console.log("Contact Error:", err);
    res.status(500).json({
      message: "Something went wrong",
      error: err.message,
    });
  }
};

module.exports = { submitContact };