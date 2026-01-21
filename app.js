// Store students data
let students = [];

// Load students from localStorage on page load
window.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem('students');
    if (saved) {
        students = JSON.parse(saved);
        updateDisplay();
    }
});

// Add a new student
function addStudent() {
    const nameInput = document.getElementById('studentName');
    const gradeInput = document.getElementById('studentGrade');

    const name = nameInput.value.trim();
    const grade = parseFloat(gradeInput.value);

    // Validation
    if (!name) {
        alert('Please enter a student name');
        return;
    }

    if (isNaN(grade) || grade < 0 || grade > 100) {
        alert('Please enter a valid grade between 0 and 100');
        return;
    }

    // Add student
    students.push({ name, grade });

    // Save to localStorage
    localStorage.setItem('students', JSON.stringify(students));

    // Clear inputs
    nameInput.value = '';
    gradeInput.value = '';
    nameInput.focus();

    // Update display
    updateDisplay();
}

// Delete a student
function deleteStudent(index) {
    students.splice(index, 1);
    localStorage.setItem('students', JSON.stringify(students));
    updateDisplay();
}

// Clear all students
function clearAll() {
    if (students.length === 0) {
        alert('No students to clear');
        return;
    }

    if (confirm('Are you sure you want to delete all students?')) {
        students = [];
        localStorage.removeItem('students');
        updateDisplay();
    }
}

// Calculate average grade
function calculateAverage() {
    if (students.length === 0) return 0;
    const sum = students.reduce((acc, student) => acc + student.grade, 0);
    return (sum / students.length).toFixed(2);
}

// Find highest grade
function findHighest() {
    if (students.length === 0) return '-';
    return Math.max(...students.map(s => s.grade));
}

// Find lowest grade
function findLowest() {
    if (students.length === 0) return '-';
    return Math.min(...students.map(s => s.grade));
}

// Update all display elements
function updateDisplay() {
    updateStudentsList();
    updateStatistics();
}

// Display all students
function updateStudentsList() {
    const listContainer = document.getElementById('studentsList');

    if (students.length === 0) {
        listContainer.innerHTML = '<p class="empty-message">No students added yet</p>';
        return;
    }

    // Sort students by name
    const sortedStudents = [...students].sort((a, b) => a.name.localeCompare(b.name));

    listContainer.innerHTML = sortedStudents
        .map((student, index) => {
            const originalIndex = students.indexOf(student);
            const gradeColor = student.grade >= 80 ? '#28a745' : student.grade >= 60 ? '#ffc107' : '#dc3545';

            return `
                <div class="student-item">
                    <div class="student-info">
                        <div class="student-name">${escapeHtml(student.name)}</div>
                    </div>
                    <div class="student-grade" style="color: ${gradeColor}">${student.grade}</div>
                    <button class="delete-btn" onclick="deleteStudent(${originalIndex})">Delete</button>
                </div>
            `;
        })
        .join('');
}

// Update statistics
function updateStatistics() {
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('averageGrade').textContent = calculateAverage() || '-';
    document.getElementById('medianGrade').textContent = calculateMedian();
    document.getElementById('highestGrade').textContent = findHighest();
    document.getElementById('lowestGrade').textContent = findLowest();
    updateDistribution();
}

// Calculate median grade
function calculateMedian() {
    if (students.length === 0) return '-';
    const sorted = [...students].map(s => s.grade).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    
    if (sorted.length % 2 !== 0) {
        return sorted[mid];
    }
    return ((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2);
}

// Get grade distribution
function getGradeDistribution() {
    const distribution = {
        'A (90-100)': 0,
        'B (80-89)': 0,
        'C (70-79)': 0,
        'D (60-69)': 0,
        'F (0-59)': 0
    };
    
    students.forEach(student => {
        if (student.grade >= 90) distribution['A (90-100)']++;
        else if (student.grade >= 80) distribution['B (80-89)']++;
        else if (student.grade >= 70) distribution['C (70-79)']++;
        else if (student.grade >= 60) distribution['D (60-69)']++;
        else distribution['F (0-59)']++;
    });
    
    return distribution;
}

// Update grade distribution display
function updateDistribution() {
    const dist = getGradeDistribution();
    const distContainer = document.getElementById('distribution');
    
    if (students.length === 0) {
        distContainer.innerHTML = '<p class="empty-message">No data</p>';
        return;
    }
    
    distContainer.innerHTML = Object.entries(dist)
        .map(([grade, count]) => {
            const percentage = ((count / students.length) * 100).toFixed(0);
            return `
                <div class="distribution-item">
                    <span class="grade-label">${grade}</span>
                    <div class="distribution-bar">
                        <div class="distribution-fill" style="width: ${percentage}%"></div>
                    </div>
                    <span class="distribution-count">${count}</span>
                </div>
            `;
        })
        .join('');
}

// Export students as CSV
function exportAsCSV() {
    if (students.length === 0) {
        alert('No students to export');
        return;
    }
    
    let csv = 'Student Name,Grade\n';
    students.forEach(student => {
        csv += `${student.name},${student.grade}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Allow Enter key to add student
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('studentGrade').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addStudent();
        }
    });

    document.getElementById('studentName').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('studentGrade').focus();
        }
    });
});
