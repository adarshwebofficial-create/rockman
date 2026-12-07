// Alternative Google Apps Script Code (Without Drive)
// Email Resume as Attachment instead of saving to Drive

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents);
    var dateTime = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy hh:mm:ss a");

    if (data.formType === "Career") {
      var resumeStatus = "No resume attached";
      
      // Send email with resume attachment if provided
      if (data.resumeBase64 && data.resumeName) {
        try {
          var bytes = Utilities.base64Decode(data.resumeBase64);
          var blob = Utilities.newBlob(bytes, data.resumeType || "application/pdf", data.resumeName);
          
          // Send email to HR with resume attachment
          var recipient = "hr@rockmanac.com"; // Change this to actual HR email
          var subject = "New Career Application - " + (data.name || "Candidate");
          var body = "New career application received:\n\n" +
                     "Name: " + (data.name || "") + "\n" +
                     "Email: " + (data.email || "") + "\n" +
                     "Phone: " + (data.phone || "") + "\n" +
                     "Location: " + (data.location || "") + "\n" +
                     "Qualification: " + (data.qualification || "") + "\n" +
                     "Experience: " + (data.experience || "") + " years\n" +
                     "Position: " + (data.position || "") + "\n" +
                     "Message: " + (data.message || "") + "\n\n" +
                     "Resume is attached to this email.\n" +
                     "Date/Time: " + dateTime;
          
          MailApp.sendEmail({
            to: recipient,
            subject: subject,
            body: body,
            attachments: [blob]
          });
          
          resumeStatus = "Sent via email";
        } catch (emailError) {
          resumeStatus = "Email failed: " + emailError.toString();
        }
      }

      var careerSheet = ss.getSheetByName("Career");
      if (!careerSheet) {
        careerSheet = ss.insertSheet("Career");
        // Add headers
        careerSheet.appendRow([
          "Date/Time", "Name", "Email", "Phone", "Location", 
          "Qualification", "Experience", "Position", "Resume Status", "Message"
        ]);
      }
      
      careerSheet.appendRow([
        dateTime,
        data.name || "",
        data.email || "",
        data.phone || "",
        data.location || "",
        data.qualification || "",
        data.experience || "",
        data.position || "",
        resumeStatus,
        data.message || ""
      ]);
      
      // Send confirmation email to applicant
      if (data.email) {
        try {
          MailApp.sendEmail({
            to: data.email,
            subject: "Application Received - Rockman Advanced Composites",
            body: "Dear " + (data.name || "Candidate") + ",\n\n" +
                  "Thank you for your interest in joining Rockman Advanced Composites.\n\n" +
                  "We have received your application for the position of " + (data.position || "the applied role") + ".\n" +
                  "Our HR team will review your application and contact you soon.\n\n" +
                  "Best regards,\n" +
                  "Rockman Advanced Composites HR Team"
          });
        } catch (confirmError) {
          // Silent fail for confirmation email
        }
      }
      
    } else {
      // Contact Form
      var contactSheet = ss.getSheetByName("Contact");
      if (!contactSheet) {
        contactSheet = ss.insertSheet("Contact");
        // Add headers
        contactSheet.appendRow([
          "Date/Time", "Name", "Phone", "Email", "Designation", "Firm Name", "Message"
        ]);
      }
      
      contactSheet.appendRow([
        dateTime,
        data.name || "",
        data.phone || "",
        data.email || "",
        data.designation || "",
        data.firmName || "",
        data.message || ""
      ]);
      
      // Send notification email to company
      try {
        var recipient = "info@rockmanac.com"; // Change this to actual contact email
        MailApp.sendEmail({
          to: recipient,
          subject: "New Contact Form Submission",
          body: "New contact form submission:\n\n" +
                "Name: " + (data.name || "") + "\n" +
                "Phone: " + (data.phone || "") + "\n" +
                "Email: " + (data.email || "") + "\n" +
                "Designation: " + (data.designation || "") + "\n" +
                "Firm: " + (data.firmName || "") + "\n" +
                "Message: " + (data.message || "") + "\n\n" +
                "Date/Time: " + dateTime
        });
      } catch (notifyError) {
        // Silent fail
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "Form submitted successfully!" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Required OAuth Scopes for manifest (appsscript.json):
/*
{
  "timeZone": "Asia/Kolkata",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets.currentonly",
    "https://www.googleapis.com/auth/script.send_mail",
    "https://www.googleapis.com/auth/script.external_request"
  ]
}
*/
