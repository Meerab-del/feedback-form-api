// grabbing all the elements I need up front so I'm not querying the DOM
// over and over again inside functions
const form = document.getElementById("feedbackForm");
const submitButton = document.getElementById("submitButton");
const statusBox = document.getElementById("formStatus");
const messageInput = document.getElementById("message");
const messageCounter = document.getElementById("messageCounter");
const postsList = document.getElementById("postsList");

// error <p> elements for each field, keyed the same way as formFields below
// so I can loop over them easily instead of writing the same code 5 times
const errorElements = {
  fullName: document.getElementById("fullNameError"),
  email: document.getElementById("emailError"),
  category: document.getElementById("categoryError"),
  rating: document.getElementById("ratingError"),
  message: document.getElementById("messageError")
};

const formFields = {
  fullName: document.getElementById("fullName"),
  email: document.getElementById("email"),
  category: document.getElementById("category"),
  rating: document.querySelector('input[name="rating"]'),
  message: messageInput
};

// shows a message in the status box and colors it based on type
// (loading / success / error) using the classes defined in style.css
function setStatus(message, type = "") {
  statusBox.textContent = message;
  statusBox.className = `status show ${type}`.trim();
}

function clearStatus() {
  statusBox.textContent = "";
  statusBox.className = "status";
}

// toggles the "in flight" state of the form: disables the button,
// swaps in a spinner + "Sending..." text, and shows a loading status
function setBusy(isBusy) {
  submitButton.disabled = isBusy;
  if (isBusy) {
    submitButton.innerHTML = '<span class="spinner"></span>Sending...';
    setStatus("Sending your feedback...", "loading");
  } else {
    submitButton.innerHTML = "Submit feedback";
  }
}

function setFieldError(field, message) {
  errorElements[field].textContent = message;
}

function clearErrors() {
  Object.keys(errorElements).forEach((field) => setFieldError(field, ""));
}

// runs all the validation rules from the task doc (min/max length, required
// fields, email format) and fills in the inline error messages if anything
// is wrong. returns true only when every field is valid.
function validateForm() {
  clearErrors();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const category = document.getElementById("category").value;
  const rating = form.querySelector('input[name="rating"]:checked');
  const message = messageInput.value.trim();

  const errors = {};

  if (!fullName) {
    errors.fullName = "Please enter your full name.";
  } else if (fullName.length < 3 || fullName.length > 50) {
    errors.fullName = "Your name should be between 3 and 50 characters.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!category) {
    errors.category = "Please choose a category.";
  }

  if (!rating) {
    errors.rating = "Please select a rating from 1 to 5.";
  }

  if (!message) {
    errors.message = "Please write a message.";
  } else if (message.length < 10 || message.length > 500) {
    errors.message = "Your message should be between 10 and 500 characters.";
  }

  Object.entries(errors).forEach(([field, message]) => setFieldError(field, message));
  return Object.keys(errors).length === 0;
}

// keeps the "x / 500" counter under the message box in sync as the user types
function updateMessageCounter() {
  const count = messageInput.value.length;
  messageCounter.textContent = `${count} / 500`;
}

// live validation: as soon as a field becomes valid again, clear its error
// right away instead of making the user wait until they hit submit
function attachLiveValidation() {
  ["fullName", "email", "category", "message"].forEach((fieldName) => {
    formFields[fieldName].addEventListener("input", () => {
      const fieldValue = formFields[fieldName].value.trim();
      if (fieldName === "fullName") {
        if (fieldValue.length >= 3 || !fieldValue) {
          setFieldError(fieldName, "");
        }
      } else if (fieldName === "email") {
        if (!fieldValue || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fieldValue)) {
          setFieldError(fieldName, "");
        }
      } else if (fieldName === "category") {
        if (fieldValue) {
          setFieldError(fieldName, "");
        }
      } else if (fieldName === "message") {
        if (fieldValue.length >= 10 || !fieldValue) {
          setFieldError(fieldName, "");
        }
      }
    });
  });

  form.querySelectorAll('input[name="rating"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      setFieldError("rating", "");
    });
  });
}

// bonus feature: pulls the latest 5 posts from JSONPlaceholder and renders
// them under the form so there's something to look at besides an empty page
async function loadRecentPosts() {
  postsList.innerHTML = "Loading recent feedback…";
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
    if (!response.ok) {
      throw new Error("Unable to load recent feedback");
    }

    const posts = await response.json();
    if (!posts.length) {
      postsList.innerHTML = '<p class="post-card">No feedback yet.</p>';
      return;
    }

    // JSONPlaceholder posts only have title/body, so I'm reusing those
    // fields just to display something readable in each card
    postsList.innerHTML = posts
      .map(
        (post) => `
          <article class="post-card">
            <strong>${post.title}</strong>
            <p>${post.body}</p>
          </article>
        `
      )
      .join("");
  } catch (error) {
    // network hiccup or the API is down - don't break the whole page over it
    postsList.innerHTML = '<p class="post-card">Unable to load recent feedback right now.</p>';
  }
}

form.addEventListener("submit", async (event) => {
  // stop the browser from doing a full page reload, otherwise this whole
  // script would just restart and we'd lose the loading/success/error states
  event.preventDefault();
  clearStatus();

  if (!validateForm()) {
    setStatus("Please fix the highlighted fields and try again.", "error");
    return;
  }

  const formData = {
    name: document.getElementById("fullName").value.trim(),
    email: document.getElementById("email").value.trim(),
    category: document.getElementById("category").value,
    rating: form.querySelector('input[name="rating"]:checked').value,
    message: messageInput.value.trim()
  };

  setBusy(true);

  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });

    // fetch only rejects on network failure, not on 4xx/5xx responses,
    // so I have to check response.ok myself before treating this as a success
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    const firstName = formData.name.split(" ")[0] || "there";
    setStatus(`Thank you, ${firstName}! Your feedback was saved with ID ${data.id}.`, "success");
    form.reset();
    updateMessageCounter();
    clearErrors();
    await loadRecentPosts();
  } catch (error) {
    // on failure I deliberately do NOT call form.reset(), so the user's
    // input stays there and they can just hit submit again
    setStatus("Something went wrong. Please try again.", "error");
  } finally {
    setBusy(false);
  }
});

messageInput.addEventListener("input", () => {
  updateMessageCounter();
});

// initial setup on page load
updateMessageCounter();
attachLiveValidation();
loadRecentPosts();
