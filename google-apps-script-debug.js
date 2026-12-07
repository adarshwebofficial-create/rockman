// DEBUG VERSION - Google Apps Script
// Copy this to your Google Apps Script editor to debug email issues

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents);
    var dateTime = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy hh:mm:ss a");

    if (data.formType === "Career") {
      // ========== CAREER FORM ==========
      var resumeLink = "";
      if (data.resumeBase64 && data.resumeName) {
        try {
          var folders = DriveApp.getFoldersByName("Career Resumes");
          var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder("Career Resumes");
          var bytes = Utilities.base64Decode(data.resumeBase64);
          var blob = Utilities.newBlob(bytes, data.resumeType || "application/pdf", data.resumeName);
          var file = folder.createFile(blob);
          file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          resumeLink = file.getUrl();
          Logger.log("✅ Resume uploaded: " + resumeLink);
        } catch (driveError) {
          Logger.log("❌ Drive error: " + driveError.toString());
          resumeLink = "Error uploading resume: " + driveError.toString();
        }
      }

      // Save to spreadsheet
      var careerSheet = ss.getSheetByName("Career");
      careerSheet.appendRow([
        dateTime,
        data.name || "",
        data.email || "",
        data.phone || "",
        data.location || "",
        data.qualification || "",
        data.experience || "",
        data.position || "",
        resumeLink,
        data.message || ""
      ]);
      Logger.log("✅ Data saved to Career sheet");

      // ========== SEND EMAIL TO HR/ADMIN ==========
      var recipientEmail = "adarshsingh1083@gmail.com"; // 👈 CHANGE THIS TO ACTUAL HR EMAIL
      
      Logger.log("📧 Attempting to send email to: " + recipientEmail);
      
      var emailSubject = "🆕 New Career Application - " + (data.name || "Candidate");
      
      var emailBody = "Dear HR Team,\n\n" +
                      "A new career application has been submitted on the Rockman Advanced Composites website.\n\n" +
                      "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                      "📋 APPLICATION DETAILS\n" +
                      "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                      "👤 Name: " + (data.name || "N/A") + "\n" +
                      "📧 Email: " + (data.email || "N/A") + "\n" +
                      "📱 Phone: " + (data.phone || "N/A") + "\n" +
                      "📍 Location: " + (data.location || "N/A") + "\n" +
                      "🎓 Qualification: " + (data.qualification || "N/A") + "\n" +
                      "💼 Experience: " + (data.experience || "N/A") + " years\n" +
                      "🎯 Position Applied: " + (data.position || "N/A") + "\n" +
                      "💬 Message: " + (data.message || "N/A") + "\n\n" +
                      "📎 Resume: " + (resumeLink || "Not attached") + "\n\n" +
                      "⏰ Submitted on: " + dateTime + "\n\n" +
                      "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                      "Please review and respond to the candidate.\n\n" +
                      "Best regards,\n" +
                      "Rockman Website Automation";

      // Send email with error handling
      try {
        MailApp.sendEmail({
          to: recipientEmail,
          subject: emailSubject,
          body: emailBody
        });
        Logger.log("✅ HR email sent successfully to: " + recipientEmail);
      } catch (hrEmailError) {
        Logger.log("❌ Failed to send HR email: " + hrEmailError.toString());
        // Continue execution even if HR email fails
      }

      // ========== SEND CONFIRMATION EMAIL TO CANDIDATE ==========
      if (data.email) {
        Logger.log("📧 Sending confirmation email to candidate: " + data.email);
        
        var candidateSubject = "Application Received - Rockman Advanced Composites";
        
        var candidateBody = "Dear " + (data.name || "Candidate") + ",\n\n" +
                           "Thank you for your interest in joining Rockman Advanced Composites!\n\n" +
                           "We have successfully received your application for the position of " + 
                           (data.position || "the role you applied for") + ".\n\n" +
                           "Our HR team will review your application and contact you soon if your profile matches our requirements.\n\n" +
                           "Application Details:\n" +
                           "━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                           "Name: " + (data.name || "") + "\n" +
                           "Email: " + (data.email || "") + "\n" +
                           "Position: " + (data.position || "") + "\n" +
                           "Submitted on: " + dateTime + "\n" +
                           "━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                           "If you have any questions, please feel free to reach out to us.\n\n" +
                           "Best regards,\n" +
                           "HR Team\n" +
                           "Rockman Advanced Composites\n" +
                           "www.rockmanac.com";
        
        try {
          MailApp.sendEmail({
            to: data.email,
            subject: candidateSubject,
            body: candidateBody
          });
          Logger.log("✅ Candidate confirmation email sent to: " + data.email);
        } catch (confirmError) {
          Logger.log("❌ Failed to send confirmation email: " + confirmError.toString());
        }
      }

    } else {
      // ========== CONTACT FORM ==========
      var contactSheet = ss.getSheetByName("Contact");
      contactSheet.appendRow([
        dateTime,
        data.name || "",
        data.phone || "",
        data.email || "",
        data.designation || "",
        data.firmName || "",
        data.message || ""
      ]);
      Logger.log("✅ Data saved to Contact sheet");

      // ========== SEND EMAIL FOR CONTACT FORM ==========
      var contactRecipient = "adarshsingh1083@gmail.com"; // 👈 CHANGE THIS TO ACTUAL CONTACT EMAIL
      
      Logger.log("📧 Attempting to send contact email to: " + contactRecipient);
      
      var contactSubject = "🆕 New Contact Form Submission - " + (data.name || "Website Visitor");
      
      var contactBody = "Dear Team,\n\n" +
                       "A new contact form has been submitted on the Rockman Advanced Composites website.\n\n" +
                       "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                       "📋 CONTACT DETAILS\n" +
                       "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                       "👤 Name: " + (data.name || "N/A") + "\n" +
                       "📱 Phone: " + (data.phone || "N/A") + "\n" +
                       "📧 Email: " + (data.email || "N/A") + "\n" +
                       "💼 Designation: " + (data.designation || "N/A") + "\n" +
                       "🏢 Firm Name: " + (data.firmName || "N/A") + "\n" +
                       "💬 Message:\n" + (data.message || "N/A") + "\n\n" +
                       "⏰ Submitted on: " + dateTime + "\n\n" +
                       "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                       "Please respond to the inquiry promptly.\n\n" +
                       "Best regards,\n" +
                       "Rockman Website Automation";

      // Send email
      try {
        MailApp.sendEmail({
          to: contactRecipient,
          subject: contactSubject,
          body: contactBody
        });
        Logger.log("✅ Contact notification email sent to: " + contactRecipient);
      } catch (contactEmailError) {
        Logger.log("❌ Failed to send contact email: " + contactEmailError.toString());
      }

      // ========== SEND AUTO-REPLY TO CONTACT FORM SUBMITTER ==========
      if (data.email) {
        Logger.log("📧 Sending auto-reply to: " + data.email);
        
        var autoReplySubject = "Thank You for Contacting Rockman Advanced Composites";
        
        var autoReplyBody = "Dear " + (data.name || "Visitor") + ",\n\n" +
                           "Thank you for reaching out to Rockman Advanced Composites.\n\n" +
                           "We have received your message and our team will get back to you within 24-48 hours.\n\n" +
                           "Your Message:\n" +
                           "━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                           (data.message || "N/A") + "\n" +
                           "━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                           "If your inquiry is urgent, please feel free to call us directly.\n\n" +
                           "Best regards,\n" +
                           "Rockman Advanced Composites Team\n" +
                           "www.rockmanac.com";
        
        try {
          MailApp.sendEmail({
            to: data.email,
            subject: autoReplySubject,
            body: autoReplyBody
          });
          Logger.log("✅ Auto-reply sent to: " + data.email);
        } catch (autoReplyError) {
          Logger.log("❌ Failed to send auto-reply: " + autoReplyError.toString());
        }
      }
    }

    Logger.log("✅ Form processing completed successfully");
    
    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "Form submitted successfully!" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log("❌ CRITICAL ERROR: " + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/*
🔍 HOW TO DEBUG:
1. Copy this code to Google Apps Script Code.gs
2. Update email addresses on line 51 and 136
3. Save and deploy
4. Submit a test form
5. Go to Apps Script Editor → Executions tab
6. Click on latest execution
7. View logs to see what happened

📧 EMAIL ADDRESSES TO UPDATE:
- Line 51: recipientEmail (Career form HR email)
- Line 136: contactRecipient (Contact form email)

✅ This version has detailed logging to help identify the issue!
*/
