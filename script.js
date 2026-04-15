// Aguarda o carregamento completo da página
document.addEventListener("DOMContentLoaded", function () {

    // Inicializa a aplicação
    initializeApp();

    /**
     * Inicializa a aplicação configurando os event listeners e carregando tarefas salvas
     */
    function initializeApp() {
        const form = document.getElementById("task-form");
        const inputTask = document.getElementById("task-input");
        const prioritySelect = document.getElementById("priority-select");
        const taskList = document.getElementById("task-list");

        // Carrega tarefas salvas do localStorage
        loadTasksFromStorage(taskList);

        // Evento ao enviar o formulário (clicar no botão)
        form.addEventListener("submit", function (event) {
            event.preventDefault(); // impede recarregar a página
            addTask(inputTask, prioritySelect, taskList);
        });
    }

    /**
     * Adiciona uma nova tarefa à lista
     * @param {HTMLElement} inputTask - Campo de entrada da tarefa
     * @param {HTMLElement} prioritySelect - Seletor de prioridade
     * @param {HTMLElement} taskList - Lista de tarefas
     */
    function addTask(inputTask, prioritySelect, taskList) {
        // Pegando valores digitados
        const taskText = inputTask.value.trim();
        const priorityValue = prioritySelect.value;

        // Validação simples
        if (!isValidTask(taskText, priorityValue)) {
            alert("Por favor, preencha a tarefa e selecione a prioridade.");
            return;
        }

        // Criando o item da tarefa
        const taskItem = createTaskItem(taskText, priorityValue);

        // Inserindo tarefa na lista
        taskList.appendChild(taskItem);

        // Salvando no localStorage
        saveTasksToStorage(taskList);

        // Limpando campos após adicionar
        clearForm(inputTask, prioritySelect);
    }

    /**
     * Valida se a tarefa é válida
     * @param {string} taskText - Texto da tarefa
     * @param {string} priorityValue - Valor da prioridade
     * @returns {boolean} - Verdadeiro se válido
     */
    function isValidTask(taskText, priorityValue) {
        return taskText !== "" && priorityValue !== "";
    }

    /**
     * Cria um item de tarefa
     * @param {string} taskText - Texto da tarefa
     * @param {string} priorityValue - Valor da prioridade
     * @param {boolean} completed - Se a tarefa está concluída (padrão false)
     * @param {string} dateTime - Data e hora formatada (opcional)
     * @returns {HTMLElement} - Elemento li da tarefa
     */
    function createTaskItem(taskText, priorityValue, completed = false, dateTime = null) {
        // Criando o item da tarefa (li)
        const li = document.createElement("li");
        li.classList.add("task-item", priorityValue);
        if (completed) {
            li.classList.add("completed");
        }

        // Capturando data e hora atual se não fornecida
        if (!dateTime) {
            const now = new Date();
            dateTime = formatDateTime(now);
        }

        // Criando o texto da tarefa com data e hora
        const span = document.createElement("span");
        span.classList.add("task-text");
        span.textContent = `${taskText} — criada em ${dateTime}`;

        // Criando botão de concluir tarefa
        const completeButton = document.createElement("button");
        completeButton.textContent = "✔";
        completeButton.classList.add("complete-btn");

        // Evento para marcar como concluída
        completeButton.addEventListener("click", () => {
            toggleTaskCompletion(li);
            saveTasksToStorage(li.parentElement); // Salva após toggle
        });

        // Criando botão de excluir tarefa
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️";
        deleteButton.classList.add("delete-btn");

        // Evento para excluir tarefa
        deleteButton.addEventListener("click", () => {
            removeTask(li);
        });

        // Adicionando elementos dentro da tarefa
        li.appendChild(span);
        li.appendChild(completeButton);
        li.appendChild(deleteButton);

        return li;
    }

    /**
     * Remove uma tarefa da lista e salva no localStorage
     * @param {HTMLElement} taskItem - Item da tarefa a remover
     */
    function removeTask(taskItem) {
        taskItem.remove();
        saveTasksToStorage(taskItem.parentElement);
    }

    /**
     * Formata a data e hora no padrão brasileiro
     * @param {Date} date - Objeto Date
     * @returns {string} - Data e hora formatada (DD/MM/AAAA às HH:MM)
     */
    function formatDateTime(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} às ${hours}:${minutes}`;
    }

    /**
     * Alterna o estado de conclusão da tarefa
     * @param {HTMLElement} taskItem - Item da tarefa
     */
    function toggleTaskCompletion(taskItem) {
        taskItem.classList.toggle("completed");
    }

    /**
     * Limpa os campos do formulário
     * @param {HTMLElement} inputTask - Campo de entrada da tarefa
     * @param {HTMLElement} prioritySelect - Seletor de prioridade
     */
    function clearForm(inputTask, prioritySelect) {
        inputTask.value = "";
        prioritySelect.value = "";
    }

    /**
     * Salva as tarefas no localStorage
     * @param {HTMLElement} taskList - Lista de tarefas
     */
    function saveTasksToStorage(taskList) {
        const tasks = [];
        const items = taskList.querySelectorAll("li");
        items.forEach(item => {
            const text = item.querySelector(".task-text").textContent.split(" — criada em ")[0];
            const priority = Array.from(item.classList).find(cls => ["alta", "media", "baixa"].includes(cls));
            const completed = item.classList.contains("completed");
            const dateTime = item.querySelector(".task-text").textContent.split(" — criada em ")[1];
            tasks.push({ text, priority, completed, dateTime });
        });
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }

    /**
     * Carrega as tarefas do localStorage
     * @param {HTMLElement} taskList - Lista de tarefas
     */
    function loadTasksFromStorage(taskList) {
        const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
        tasks.forEach(task => {
            const taskItem = createTaskItem(task.text, task.priority, task.completed, task.dateTime);
            taskList.appendChild(taskItem);
        });
    }

    /**
     * Filtra tarefas para mostrar todas
     * @param {HTMLElement} taskList - Lista de tarefas
     */
    function showAllTasks(taskList) {
        const items = taskList.querySelectorAll("li");
        items.forEach(item => item.style.display = "flex");
    }

    /**
     * Filtra tarefas para mostrar apenas pendentes
     * @param {HTMLElement} taskList - Lista de tarefas
     */
    function showPendingTasks(taskList) {
        const items = taskList.querySelectorAll("li");
        items.forEach(item => {
            item.style.display = item.classList.contains("completed") ? "none" : "flex";
        });
    }

    /**
     * Filtra tarefas para mostrar apenas concluídas
     * @param {HTMLElement} taskList - Lista de tarefas
     */
    function showCompletedTasks(taskList) {
        const items = taskList.querySelectorAll("li");
        items.forEach(item => {
            item.style.display = item.classList.contains("completed") ? "flex" : "none";
        });
    }

    /**
     * Conta as tarefas pendentes e concluídas
     * @param {HTMLElement} taskList - Lista de tarefas
     * @returns {object} - { pending: number, completed: number }
     */
    function countTasks(taskList) {
        const items = taskList.querySelectorAll("li");
        let pending = 0;
        let completed = 0;
        items.forEach(item => {
            if (item.classList.contains("completed")) {
                completed++;
            } else {
                pending++;
            }
        });
        return { pending, completed };
    }

});