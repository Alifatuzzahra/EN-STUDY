
// EN-STUDY
// JavaScript utama aplikasi

console.log("EN-STUDY berhasil dijalankan!");

document.addEventListener("DOMContentLoaded", function () {
    // Mengambil data perubahan jadwal
    let scheduleChanges = JSON.parse(localStorage.getItem("scheduleChanges")) || [];
        // Menentukan jadwal kuliah yang sedang berlaku
    function getEffectiveSchedule(schedule) {

        const today = new Date().toISOString().split("T")[0];

        const activeChange = scheduleChanges
            .slice()
            .reverse()
            .find(function (change) {

                if (change.course !== schedule.name) {
                    return false;
                }

                if (change.type === "Permanen") {
                    return true;
                }

                if (change.type === "Sementara") {
                    return change.until >= today;
                }

                return false;
            });

        // Jika tidak ada perubahan, gunakan jadwal asli
        if (!activeChange) {
            return schedule;
        }

        // Jika ada perubahan, gunakan jadwal yang baru
        return {
            ...schedule,
            day: activeChange.day,
            start: activeChange.start,
            end: activeChange.end,
            room: activeChange.room
        };
    }

    console.log("Halaman EN-STUDY sudah siap.");

    // Mengambil elemen formulir
    const scheduleForm = document.getElementById("scheduleForm");
    const scheduleList = document.getElementById("scheduleList");

    // Mengambil jadwal yang pernah disimpan
    let schedules = JSON.parse(localStorage.getItem("schedules")) || [];

    // Menampilkan daftar jadwal
    function displaySchedules() {

        scheduleList.innerHTML = "<h3>Daftar Jadwal Kuliah</h3>";

        if (schedules.length === 0) {
            scheduleList.innerHTML +=
                "<p>Belum ada jadwal yang ditambahkan.</p>";
            return;
        }

        schedules.forEach(function (schedule, index) {

            const effectiveSchedule = getEffectiveSchedule(schedule);
            
            const scheduleCard = document.createElement("div");

            scheduleCard.innerHTML = `
                <h4>${schedule.name}</h4>
                <p>Hari: ${effectiveSchedule.day}</p>
                <p>Waktu: ${effectiveSchedule.start} - ${effectiveSchedule.end}</p>
                <p>Ruangan: ${effectiveSchedule.room}</p>
                <button onclick="deleteSchedule(${index})">
                    Hapus Jadwal
                </button>
                <hr>
            `;

            scheduleList.appendChild(scheduleCard);
        });
    }

    // Menambahkan jadwal baru
    scheduleForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("courseName").value.trim();
        const day = document.getElementById("courseDay").value;
        const start = document.getElementById("startTime").value;
        const end = document.getElementById("endTime").value;
        const room = document.getElementById("courseRoom").value.trim();

        if (end <= start) {
            alert("Jam selesai harus lebih besar dari jam mulai!");
            return;
        }

        // Memeriksa apakah jadwal bertabrakan
        const hasConflict = schedules.some(function (schedule) {

            const effectiveSchedule = getEffectiveSchedule(schedule);

            return effectiveSchedule.day === day &&
            start < effectiveSchedule.end &&
            effectiveSchedule.start < end;

        });

        if (hasConflict) {
            alert("Jadwal bertabrakan dengan mata kuliah lain!");
            return;
        }
        const newSchedule = {
            name: name,
            day: day,
            start: start,
            end: end,
            room: room
        };

        schedules.push(newSchedule);

        localStorage.setItem("schedules", JSON.stringify(schedules));

        displaySchedules();
        updateDashboard();

        scheduleForm.reset();

        alert("Jadwal kuliah berhasil ditambahkan!");
    });

    // Menampilkan jadwal saat halaman dibuka
    displaySchedules();

    // Fungsi menghapus jadwal
    window.deleteSchedule = function (index) {

        schedules.splice(index, 1);

        localStorage.setItem("schedules", JSON.stringify(schedules));

        displaySchedules();
        updateDashboard();
    };

    // =================================
    // FITUR DAFTAR TUGAS
    // =================================

    const taskForm = document.getElementById("taskForm");
    const taskList = document.getElementById("taskList");

    // Mengambil data tugas yang tersimpan
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

    // Menampilkan daftar tugas
    function displayTasks() {

        taskList.innerHTML = "<h3>Daftar Tugas Saya</h3>";

        if (tasks.length === 0) {
            taskList.innerHTML +=
                "<p>Belum ada tugas yang ditambahkan.</p>";
            return;
        }

        tasks.forEach(function (task, index) {

            const taskCard = document.createElement("div");

            const taskTitle = document.createElement("h4");
            taskTitle.textContent = task.name;

            const taskCourse = document.createElement("p");
            taskCourse.textContent = "Mata Kuliah: " + task.course;

            const taskDeadline = document.createElement("p");
            taskDeadline.textContent = "Deadline: " + task.deadline;

            const taskDifficulty = document.createElement("p");
            taskDifficulty.textContent =
                "Tingkat Kesulitan: " + task.difficulty;

            // Memastikan tugas memiliki status
            if (typeof task.completed !== "boolean") {
                task.completed = false;
            }

            // Menghitung sisa waktu deadline
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const deadlineDate = new Date(
                task.deadline + "T00:00:00"
            );

            const remainingTime = Math.ceil(
                (deadlineDate - today) / (1000 * 60 * 60 * 24)
            );

            // Menentukan prioritas tugas
            const isDeadlineNear =
                remainingTime >= 0 && remainingTime <= 3;

            const isDifficult = task.difficulty === "Sulit";

            const isPriority =
                !task.completed && (isDeadlineNear || isDifficult);

            const priorityText = document.createElement("p");

            priorityText.textContent = isPriority
                ? "Prioritas: TINGGI"
                : "Prioritas: Normal";

            // Menampilkan status tugas
            const statusText = document.createElement("p");

            statusText.textContent = task.completed
                ? "Status: Selesai"
                : "Status: Belum Selesai";

            // Tombol mengubah status tugas
            const statusButton = document.createElement("button");

            statusButton.textContent = task.completed
                ? "Kembalikan ke Belum Selesai"
                : "Tandai Selesai";

            statusButton.type = "button";

            statusButton.addEventListener("click", function () {

                task.completed = !task.completed;

                localStorage.setItem(
                    "tasks",
                    JSON.stringify(tasks)
                );

                displayTasks();
                updateDashboard();
            });

            // Tombol menghapus tugas
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Hapus Tugas";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", function () {

                tasks.splice(index, 1);

                localStorage.setItem(
                    "tasks",
                    JSON.stringify(tasks)
                );

                displayTasks();
                updateDashboard();
            });

            taskCard.appendChild(taskTitle);
            taskCard.appendChild(taskCourse);
            taskCard.appendChild(taskDeadline);
            taskCard.appendChild(taskDifficulty);
            taskCard.appendChild(priorityText);
            taskCard.appendChild(statusText);
            taskCard.appendChild(statusButton);
            taskCard.appendChild(deleteButton);

            taskList.appendChild(taskCard);

        });
    }

    // Menambahkan tugas baru
    taskForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("taskName").value.trim();
        const course = document.getElementById("taskCourse").value.trim();
        const deadline = document.getElementById("taskDeadline").value;
        const difficulty = document.getElementById("taskDifficulty").value;

        const newTask = {
            name: name,
            course: course,
            deadline: deadline,
            difficulty: difficulty,
            completed: false
        };

        tasks.push(newTask);

        localStorage.setItem("tasks", JSON.stringify(tasks));

        displayTasks();
        updateDashboard();

        taskForm.reset();

        alert("Tugas berhasil ditambahkan!");

    });

    // Menampilkan tugas saat halaman dibuka
    displayTasks();
    
    // =================================
    // FITUR KALENDER UJIAN
    // =================================

    const examForm = document.getElementById("examForm");
    const examList = document.getElementById("examList");

    // Mengambil data ujian yang tersimpan
    let exams = JSON.parse(localStorage.getItem("exams")) || [];

    // Menampilkan daftar ujian
    function displayExams() {

        examList.innerHTML = "<h3>Daftar Jadwal Ujian</h3>";

        if (exams.length === 0) {
            examList.innerHTML +=
                "<p>Belum ada ujian yang ditambahkan.</p>";
            return;
        }

        exams.forEach(function (exam, index) {

            const examCard = document.createElement("div");

            const examTitle = document.createElement("h4");
            examTitle.textContent = exam.name;

            const examCourse = document.createElement("p");
            examCourse.textContent = "Mata Kuliah: " + exam.course;

            const examDate = document.createElement("p");
            examDate.textContent = "Tanggal: " + exam.date;

            const examTime = document.createElement("p");
            examTime.textContent =
                "Waktu: " + exam.start + " - " + exam.end;

            const examMethod = document.createElement("p");
            examMethod.textContent = "Metode: " + exam.method;

            const examLocation = document.createElement("p");
            examLocation.textContent =
                "Lokasi / Tautan: " + exam.location;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Hapus Ujian";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", function () {

                exams.splice(index, 1);

                localStorage.setItem(
                    "exams",
                    JSON.stringify(exams)
                );

                displayExams();
                updateDashboard();
            });

            examCard.appendChild(examTitle);
            examCard.appendChild(examCourse);
            examCard.appendChild(examDate);
            examCard.appendChild(examTime);
            examCard.appendChild(examMethod);
            examCard.appendChild(examLocation);
            examCard.appendChild(deleteButton);

            examList.appendChild(examCard);

        });
    }

    // Menambahkan jadwal ujian
    examForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("examName").value;
        const course = document.getElementById("examCourse").value.trim();
        const date = document.getElementById("examDate").value;
        const start = document.getElementById("examStart").value;
        const end = document.getElementById("examEnd").value;
        const method = document.getElementById("examMethod").value;
        const location = document.getElementById("examLocation").value.trim();

        if (end <= start) {
            alert("Jam selesai harus lebih besar dari jam mulai!");
            return;
        }

        const newExam = {
            name: name,
            course: course,
            date: date,
            start: start,
            end: end,
            method: method,
            location: location
        };

        exams.push(newExam);

        localStorage.setItem("exams", JSON.stringify(exams));

        displayExams();
        updateDashboard();

        examForm.reset();

        alert("Jadwal ujian berhasil ditambahkan!");

    });

    // Menampilkan ujian saat halaman dibuka
    displayExams();

    // =================================
    // DASHBOARD OTOMATIS
    // =================================

    const scheduleCount = document.getElementById("scheduleCount");
    const taskCount = document.getElementById("taskCount");
    const examCount = document.getElementById("examCount");

    function updateDashboard() {

        // Menghitung jadwal kuliah hari ini
        const today = new Date().toLocaleDateString("id-ID", {
            weekday: "long"
        });

        const todaySchedules = schedules.filter(function (schedule) {
            const effectiveSchedule = getEffectiveSchedule(schedule);
            return effectiveSchedule.day.toLowerCase() === today.toLowerCase();
        });

        scheduleCount.textContent = todaySchedules.length;

        // Menghitung tugas yang belum selesai
        const unfinishedTasks = tasks.filter(function (task) {
            return !task.completed;
        });

        taskCount.textContent = unfinishedTasks.length;

        // Menghitung ujian yang belum lewat
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);

        const upcomingExams = exams.filter(function (exam) {
            return new Date(exam.date + "T00:00:00") >= todayDate;
        });

        examCount.textContent = upcomingExams.length;

    }

    // Memperbarui Dashboard
    updateDashboard();

    // =================================
    // FITUR PENGINGAT
    // =================================
    const reminderList = document.getElementById("reminderList");

    function displayReminders() {

        reminderList.innerHTML = "";

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let reminders = [];

        // Memeriksa deadline tugas
        tasks.forEach(function (task) {

            if (!task.completed) {

                const deadlineDate = new Date(
                    task.deadline + "T00:00:00"
                );

                const remainingTime = Math.ceil(
                    (deadlineDate - today) / (1000 * 60 * 60 * 24)
                );

                if (remainingTime <= 3) {

                    reminders.push({
                        name: task.name,
                        course: task.course,
                        date: task.deadline,
                        type: "Tugas",
                        remaining: remainingTime
                    });

                }
            }
        });

        // Memeriksa jadwal ujian
        exams.forEach(function (exam) {

            const examDate = new Date(exam.date + "T00:00:00");

            const remainingTime = Math.ceil(
                (examDate - today) / (1000 * 60 * 60 * 24)
            );

            if (remainingTime >= 0 && remainingTime <= 3) {

                reminders.push({
                    name: exam.name,
                    course: exam.course,
                    date: exam.date,
                    type: "Ujian",
                    remaining: remainingTime
                });

            }
        });

        // Mengurutkan pengingat berdasarkan tanggal
        reminders.sort(function (a, b) {
            return a.remaining - b.remaining;
        });

        // Menampilkan pengingat
        if (reminders.length === 0) {
            reminderList.innerHTML =
                "<p>Belum ada pengingat dalam 3 hari ke depan.</p>";
            return;
        }

        reminders.forEach(function (reminder) {

            const reminderCard = document.createElement("div");

            const title = document.createElement("h4");
            title.textContent = reminder.type + ": " + reminder.name;

            const course = document.createElement("p");
            course.textContent = "Mata Kuliah: " + reminder.course;

            const date = document.createElement("p");
            date.textContent = "Tanggal: " + reminder.date;

            const status = document.createElement("p");

            if (reminder.remaining < 0) {
                status.textContent = "Terlambat!";
            } else if (reminder.remaining === 0) {
                status.textContent = "Hari ini!";
            } else {
                status.textContent =
                    reminder.remaining + " hari lagi";
            }

            reminderCard.appendChild(title);
            reminderCard.appendChild(course);
            reminderCard.appendChild(date);
            reminderCard.appendChild(status);

            reminderList.appendChild(reminderCard);

        });

    }

    // Menampilkan pengingat saat halaman dibuka
    displayReminders();
        // =================================
    // FITUR PERUBAHAN JADWAL
    // =================================

    const scheduleChangeForm = document.getElementById("scheduleChangeForm");
    const scheduleChangeList = document.getElementById("scheduleChangeList");

    // Menampilkan daftar perubahan jadwal
    function displayScheduleChanges() {

        scheduleChangeList.innerHTML =
            "<h3>Daftar Perubahan Jadwal</h3>";
                // Menghapus perubahan sementara yang sudah kedaluwarsa
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        scheduleChanges = scheduleChanges.filter(function (change) {

            if (change.type === "Sementara" && change.until) {

                const endDate = new Date(change.until + "T00:00:00");

                return endDate >= today;
            }

            return true;
        });

        localStorage.setItem(
            "scheduleChanges",
            JSON.stringify(scheduleChanges)
        );
        if (scheduleChanges.length === 0) {
            scheduleChangeList.innerHTML +=
                "<p>Belum ada perubahan jadwal.</p>";
            return;
        }

        scheduleChanges.forEach(function (change, index) {

            const changeCard = document.createElement("div");

            const title = document.createElement("h4");
            title.textContent = change.course;

            const type = document.createElement("p");
            type.textContent = "Jenis: " + change.type;

            const day = document.createElement("p");
            day.textContent = "Hari: " + change.day;

            const time = document.createElement("p");
            time.textContent =
                "Waktu: " + change.start + " - " + change.end;

            const room = document.createElement("p");
            room.textContent = "Ruangan: " + change.room;

            const reason = document.createElement("p");
            reason.textContent = "Alasan: " + change.reason;

            const until = document.createElement("p");
            until.textContent = change.type === "Sementara"
                ? "Berlaku sampai: " + change.until
                : "Berlaku permanen";

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Hapus Perubahan";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", function () {

                scheduleChanges.splice(index, 1);

                displaySchedules();
                updateDashboard();
                
                localStorage.setItem(
                    "scheduleChanges",
                    JSON.stringify(scheduleChanges)
                );

                displayScheduleChanges();

            });

            changeCard.appendChild(title);
            changeCard.appendChild(type);
            changeCard.appendChild(day);
            changeCard.appendChild(time);
            changeCard.appendChild(room);
            changeCard.appendChild(reason);
            changeCard.appendChild(until);
            changeCard.appendChild(deleteButton);

            scheduleChangeList.appendChild(changeCard);

        });
    }

    // Menampilkan data saat halaman dibuka
    displayScheduleChanges();
    displaySchedules();
    updateDashboard();
        // Menyimpan perubahan jadwal baru
    scheduleChangeForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const course = document.getElementById("changeCourse").value.trim();
        const type = document.getElementById("changeType").value;
        const day = document.getElementById("changeDay").value;
        const start = document.getElementById("changeStart").value;
        const end = document.getElementById("changeEnd").value;
        const room = document.getElementById("changeRoom").value.trim();
        const reason = document.getElementById("changeReason").value.trim();
        const until = document.getElementById("changeUntil").value;

        // Memeriksa jam
        if (end <= start) {
            alert("Jam selesai harus lebih besar dari jam mulai!");
            return;
        }

        // Memeriksa tanggal perubahan sementara
        if (type === "Sementara" && until === "") {
            alert("Tanggal berakhir wajib diisi untuk perubahan sementara!");
            return;
        }

        // Membuat data perubahan jadwal
        const newChange = {
            course: course,
            type: type,
            day: day,
            start: start,
            end: end,
            room: room,
            reason: reason,
            until: until
        };

        // Menyimpan perubahan
        scheduleChanges.push(newChange);

        displaySchedules();
        updateDashboard();

        localStorage.setItem(
            "scheduleChanges",
            JSON.stringify(scheduleChanges)
        );

        // Menampilkan perubahan baru
        displayScheduleChanges();

        // Mengosongkan formulir
        scheduleChangeForm.reset();

        alert("Perubahan jadwal berhasil disimpan!");

    });
});
