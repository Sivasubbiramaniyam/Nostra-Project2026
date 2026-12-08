function showFormMessage(form, message, isError = false) {
  let messageElement = form.querySelector(".form-message");
  if (!messageElement) {
    messageElement = document.createElement("p");
    messageElement.className = "form-message";
    form.appendChild(messageElement);
  }
  messageElement.textContent = message;
  messageElement.style.color = isError ? "crimson" : "seagreen";
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const { error } = await nostraSupabase.auth.signInWithPassword({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (error) {
      showFormMessage(loginForm, error.message, true);
      return;
    }
    showFormMessage(loginForm, "Login successful. Redirecting...");
    window.setTimeout(() => window.location.assign("index.html"), 700);
  });
}

const signupForm = document.getElementById("signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(signupForm);
    const password = formData.get("password");

    if (password !== formData.get("confirm-password")) {
      showFormMessage(signupForm, "Passwords do not match.", true);
      return;
    }

    const { error } = await nostraSupabase.auth.signUp({
      email: formData.get("email"),
      password,
      options: { data: { full_name: formData.get("name") } },
    });

    if (error) {
      showFormMessage(signupForm, error.message, true);
      return;
    }
    showFormMessage(
      signupForm,
      "Account created. Check your email if confirmation is enabled."
    );
    signupForm.reset();
  });
}

const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const submitButton = contactForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      const { error } = await nostraSupabase.functions.invoke("submit-contact", {
        body: {
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
        },
      });
      if (error) throw error;
    } catch (error) {
      let errorMessage = error.message || "Unable to send your message. Please try again.";
      // Supabase function errors include the response in `context`; read our
      // backend's safe, user-facing reason rather than only showing "non-2xx".
      if (error.context instanceof Response) {
        try {
          const responseBody = await error.context.json();
          if (typeof responseBody.error === "string") errorMessage = responseBody.error;
        } catch {
          // Keep the generic Supabase message when the response is not JSON.
        }
      }
      showFormMessage(contactForm, errorMessage, true);
      submitButton.disabled = false;
      return;
    }
    showFormMessage(contactForm, "Thanks. Your message has been sent.");
    contactForm.reset();
    submitButton.disabled = false;
  });
}

const newsletterForm = document.getElementById("newsletter-form");
if (newsletterForm) {
  newsletterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = String(new FormData(newsletterForm).get("email") || "")
      .trim()
      .toLowerCase();
    if (!email || !email.includes("@")) {
      showFormMessage(newsletterForm, "Enter a valid email address.", true);
      return;
    }
    // ignoreDuplicates makes repeat sign-ups a no-op instead of an update, so
    // the public form only needs the insert policy.
    const { error } = await nostraSupabase
      .from("newsletter_subscriptions")
      .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });

    if (error) {
      showFormMessage(newsletterForm, error.message, true);
      return;
    }
    showFormMessage(newsletterForm, "You are subscribed to Nostra updates.");
    newsletterForm.reset();
  });
}
