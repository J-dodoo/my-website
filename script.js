const form = document.getElementById("item-form");
const nameInput = document.getElementById("item-name");
const quantityInput = document.getElementById("item-quantity");
const reorderInput = document.getElementById("item-reorder");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");
const formTitle = document.getElementById("form-title");
const formMessage = document.getElementById("form-message");
const searchInput = document.getElementById("search");
const inventory = document.getElementById("inventory");
const inventoryEmpty = document.getElementById("inventory-empty");
const shoppingList = document.getElementById("shopping-list");
const shoppingEmpty = document.getElementById("shopping-empty");
const copyButton = document.getElementById("copy-button");
const copyMessage = document.getElementById("copy-message");
const themeButton = document.getElementById("theme-button");


let groceries = JSON.parse(localStorage.getItem("pantrypal-items")) || [];
let editingIndex = -1;


function update(message) {

  localStorage.setItem("pantrypal-items", JSON.stringify(groceries));
  formMessage.textContent = message;
  
  showGroceries();
}


function showGroceries() {

  inventory.innerHTML = "";
  shoppingList.innerHTML = "";
  copyMessage.textContent = "";

  const searchText = searchInput.value.toLowerCase();
  let shownCount = 0;
  let buyCount = 0;

  for (let i = 0; i < groceries.length; i++) {
    const item = groceries[i];

    if (item.name.toLowerCase().includes(searchText)) {
      inventory.appendChild(makeCard(item, i));
      shownCount++;
    }

    if (item.quantity <= item.reorderAt) {
      const listItem = document.createElement("li");
      listItem.textContent = item.name + " (" + item.quantity + " on hand)";
      shoppingList.appendChild(listItem);
      buyCount++;
    }
  }

  if (groceries.length === 0) {

    inventoryEmpty.textContent = "Add your first grocery item above.";
  } else if (shownCount === 0) {

    inventoryEmpty.textContent = "No items match your search.";
  } else {
    inventoryEmpty.textContent = "";
  }

  shoppingEmpty.hidden = buyCount > 0;
  copyButton.disabled = buyCount === 0;
}


function makeButton(text, onClick) {

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}


function makeCard(item, index) {

  const card = document.createElement("article");
  card.className = "item-card";

  const info = document.createElement("div");

  const title = document.createElement("h3");
  title.textContent = item.name;

  const details = document.createElement("p");
  details.className = "muted";
  details.textContent = "Quantity " + item.quantity + " · Reorder at " + item.reorderAt;

  const status = document.createElement("span");
  if (item.quantity <= item.reorderAt) {

    status.textContent = "Reorder now";
    status.className = "stock-status reorder";
  } else if (item.quantity === item.reorderAt + 1) {

    status.textContent = "Getting low";
    status.className = "stock-status low-stock";
  } else {
    status.textContent = "In stock";
    status.className = "stock-status in-stock";
  }

  info.appendChild(title);
  info.appendChild(details);
  info.appendChild(status);

  const buttons = document.createElement("div");
  buttons.className = "actions";

  const minusButton = makeButton("−", function () {

    changeQuantity(index, -1);
  });
  minusButton.disabled = item.quantity === 0;
  minusButton.setAttribute("aria-label", "Decrease " + item.name);

  const plusButton = makeButton("+", function () {

    changeQuantity(index, 1);
  });
  plusButton.setAttribute("aria-label", "Increase " + item.name);

  const editButton = makeButton("Edit", function () {

    startEditing(index);
  });

  const deleteButton = makeButton("Delete", function () {

    deleteItem(index);
  });

  buttons.appendChild(minusButton);
  buttons.appendChild(plusButton);
  buttons.appendChild(editButton);
  buttons.appendChild(deleteButton);
  card.appendChild(info);
  card.appendChild(buttons);

  return card;
}


form.addEventListener("submit", function (event) {

  event.preventDefault();

  const name = nameInput.value.trim();
  if (name === "") {

      formMessage.textContent = "Enter an item name.";
    return;
  }

  const item = {

      name: name,
      quantity: Number(quantityInput.value),
      reorderAt: Number(reorderInput.value)
  };

  let message;
  if (editingIndex === -1) {

      groceries.push(item);
      message = name + " added.";
  } else {

      groceries[editingIndex] = item;
      message = name + " updated.";
  }

  resetForm();
  update(message);
  nameInput.focus();
});


function changeQuantity(index, amount) {

  const item = groceries[index];
    item.quantity = item.quantity + amount;

    if (index === editingIndex) {

      quantityInput.value = item.quantity;
  }

    update(item.name + " quantity is now " + item.quantity + ".");
}


function deleteItem(index) {

  const name = groceries[index].name;
    groceries.splice(index, 1);

    if (editingIndex !== -1) {

      resetForm();
  }

    update(name + " deleted.");
}


function startEditing(index) {

  const item = groceries[index];
    editingIndex = index;

    nameInput.value = item.name;
    quantityInput.value = item.quantity;
    reorderInput.value = item.reorderAt;
    formTitle.textContent = "Edit grocery item";
    saveButton.textContent = "Save changes";


    cancelButton.hidden = false;
    formMessage.textContent = "";
    nameInput.focus();
}


function resetForm() {

  form.reset();
  editingIndex = -1;
  formTitle.textContent = "Add a grocery item";
  saveButton.textContent = "Add item";
  cancelButton.hidden = true;
}


cancelButton.addEventListener("click", function () {

  resetForm();
});


searchInput.addEventListener("input", showGroceries);


copyButton.addEventListener("click", function () {

  navigator.clipboard.writeText(shoppingList.innerText);
  copyMessage.textContent = "Shopping list copied.";
});


function updateThemeButton() {

  if (document.body.classList.contains("dark")) {

    themeButton.textContent = "Light mode";
  } else {
    themeButton.textContent = "Dark mode";
  }
}

themeButton.addEventListener("click", function () {

  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {

    localStorage.setItem("pantrypal-theme", "dark");

  } 
  else {

    localStorage.setItem("pantrypal-theme", "light");
  }

  updateThemeButton();
});



if (localStorage.getItem("pantrypal-theme") === "dark") {
  document.body.classList.add("dark");
}


updateThemeButton();
showGroceries();
