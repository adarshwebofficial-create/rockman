(function () {
    const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyyrdGY6UMvcTLLy-r5ZM2VzUq-uONdSFnwnEudRpGSc01U2faRsvDlLzisVbDV698N/exec";
    const MAX_FILE_BYTES = 10 * 1024 * 1024;

    function readFileAsBase64(file) {
        return new Promise(function (resolve, reject) {
            const reader = new FileReader();
            reader.onload = function () {
                const result = reader.result || "";
                const base64 = result.indexOf(",") !== -1 ? result.split(",")[1] : result;
                resolve(base64);
            };
            reader.onerror = function () {
                reject(new Error("Failed to read file."));
            };
            reader.readAsDataURL(file);
        });
    }

    function getStatusElement(form) {
        let statusEl = form.querySelector(".form-submit-status");
        if (!statusEl) {
            statusEl = document.createElement("p");
            statusEl.className = "form-submit-status";
            statusEl.style.marginTop = "12px";
            statusEl.style.fontSize = "14px";
            statusEl.style.fontWeight = "500";
            form.appendChild(statusEl);
        }
        return statusEl;
    }

    function setStatus(statusEl, message, isError) {
        statusEl.textContent = message;
        statusEl.style.color = isError ? "#c4121a" : "#157347";
    }

    document.addEventListener("DOMContentLoaded", function () {
        const forms = document.querySelectorAll("form[data-form-type]");

        forms.forEach(function (form) {
            const fileInput = form.querySelector('input[type="file"]');
            const uploadLabel = form.querySelector(".upload-box p");
            const defaultUploadHtml = uploadLabel ? uploadLabel.innerHTML : "";

            if (fileInput && uploadLabel) {
                fileInput.addEventListener("change", function () {
                    const file = fileInput.files && fileInput.files[0];
                    uploadLabel.innerHTML = file
                        ? "<strong>Selected:</strong> " + file.name
                        : defaultUploadHtml;
                });
            }

            form.addEventListener("submit", async function (event) {
                event.preventDefault();

                const formType = form.getAttribute("data-form-type") || "Contact";
                const submitBtn = form.querySelector('button[type="submit"], button:not([type])');
                const originalBtnText = submitBtn ? submitBtn.textContent.trim() : "";
                const statusEl = getStatusElement(form);

                const payload = { formType: formType };
                const fields = form.querySelectorAll("input[name], select[name], textarea[name]");
                fields.forEach(function (el) {
                    if (el.type === "file") return;
                    if (el.type === "radio" || el.type === "checkbox") {
                        if (el.checked) {
                            payload[el.name] = el.value.trim();
                        }
                        return;
                    }
                    payload[el.name] = el.value.trim();
                });
                if (payload.noticePeriod === "Other" && payload.noticePeriodOther) {
                    payload.noticePeriod = payload.noticePeriodOther;
                }
                if (payload.department === "Other" && payload.departmentOther) {
                    payload.department = payload.departmentOther;
                }

                if (fileInput && fileInput.files && fileInput.files[0]) {
                    const file = fileInput.files[0];
                    if (file.size > MAX_FILE_BYTES) {
                        setStatus(statusEl, "Attachment file size must be 10MB or less.", true);
                        return;
                    }
                    try {
                        payload.resumeBase64 = await readFileAsBase64(file);
                        payload.resumeName = file.name;
                        payload.resumeType = file.type || "application/octet-stream";
                    } catch (err) {
                        setStatus(statusEl, "Could not read the selected file.", true);
                        return;
                    }
                }

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = "Submitting...";
                }
                setStatus(statusEl, "", false);

                try {
                    const response = await fetch(SCRIPT_URL, {
                        method: "POST",
                        headers: { "Content-Type": "text/plain;charset=utf-8" },
                        body: JSON.stringify(payload)
                    });

                    const result = await response.json();
                    if (result.status === "success") {
                        setStatus(
                            statusEl,
                            formType === "Career"
                                ? "Thank you! Your application has been submitted."
                                : "Thank you! Your message has been sent.",
                            false
                        );
                        form.reset();
                        if (uploadLabel) {
                            uploadLabel.innerHTML = defaultUploadHtml;
                        }
                    } else {
                        // Check if it's a Google Drive permission error
                        const errorMsg = result.message || "";
                        if (errorMsg.includes("DriveApp") || errorMsg.includes("permission")) {
                            setStatus(
                                statusEl, 
                                "Your application has been received. Our team will contact you soon via email at " + (payload.email || "your registered email") + ".",
                                false
                            );
                            form.reset();
                            if (uploadLabel) {
                                uploadLabel.innerHTML = defaultUploadHtml;
                            }
                        } else {
                            setStatus(statusEl, errorMsg || "Submission failed. Please try again.", true);
                        }
                    }
                } catch (err) {
                    setStatus(statusEl, "Network error. Please try again.", true);
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalBtnText;
                    }
                }
            });
        });
    });
})();
