function getIssues() {
    const issuesJSON = localStorage.getItem('mpp_issues');
    if (issuesJSON) {
        return JSON.parse(issuesJSON);
    } else {
        return [];
    }
}

function saveIssues(issues) {
    localStorage.setItem('mpp_issues', JSON.stringify(issues));
}

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    if (path.includes('index.html') || path.endsWith('/')) {
        loadHomeStats();
    } else if (path.includes('report.html')) {
        setupReportPage();
    } else if (path.includes('dashboard.html')) {
        loadDashboard();
    }
});

function loadHomeStats() {
    const issues = getIssues();
    const total = issues.length;
    const pending = issues.filter(i => i.status === 'Pending').length;
    const resolved = issues.filter(i => i.status === 'Resolved').length;

    const totalEl = document.getElementById('totalComp');
    const pendingEl = document.getElementById('pendingComp');
    const resolvedEl = document.getElementById('resolvedComp');

    if (totalEl) totalEl.innerText = total;
    if (pendingEl) pendingEl.innerText = pending;
    if (resolvedEl) resolvedEl.innerText = resolved;
}

function setupReportPage() {
    const form = document.getElementById('reportForm');
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('id');

    if (editId) {
        document.getElementById('formTitle').innerText = "Edit Issue";
        document.getElementById('submitBtn').innerText = "Update Issue";
        document.getElementById('statusGroup').style.display = "block"; 

        const issues = getIssues();
        const issue = issues.find(i => i.id == editId);

        if (issue) {
            document.getElementById('issueId').value = issue.id;
            document.getElementById('title').value = issue.title;
            document.getElementById('category').value = issue.category;
            document.getElementById('city').value = issue.city;
            document.getElementById('description').value = issue.description;
            if(document.getElementById('status')) {
                document.getElementById('status').value = issue.status;
            }
        }
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('issueId').value;
        const title = document.getElementById('title').value;
        const category = document.getElementById('category').value;
        const city = document.getElementById('city').value;
        const description = document.getElementById('description').value;
        
        let status = "Pending";
        if (id) {
             status = document.getElementById('status').value;
        }

        const issues = getIssues();

        if (id) {
            const index = issues.findIndex(i => i.id == id);
            if (index > -1) {
                issues[index] = { 
                    ...issues[index], 
                    title, category, city, description, status 
                };
                alert('Issue Updated Successfully!');
            }
        } else {
            const newIssue = {
                id: Date.now(),
                title,
                category,
                city,
                description,
                status: "Pending",
                date: new Date().toLocaleDateString()
            };
            issues.push(newIssue);
            alert('Issue Reported Successfully!');
        }

        saveIssues(issues);
        window.location.href = 'dashboard.html';
    });
}

function loadDashboard() {
    const issuesList = document.getElementById('issuesList');
    const filterStatus = document.getElementById('filterStatus').value;
    let issues = getIssues();

    if (filterStatus !== 'All') {
        issues = issues.filter(i => i.status === filterStatus);
    }

    issuesList.innerHTML = '';

    if (issues.length === 0) {
        issuesList.innerHTML = '<p>No issues found.</p>';
        return;
    }

    issues.forEach(issue => {
        const card = document.createElement('div');
        const isPending = issue.status === 'Pending';
        card.className = `issue-card ${isPending ? 'pending' : 'resolved'}`;

        card.innerHTML = `
            <div class="issue-info">
                <h3>${issue.title} <span style="font-size:0.8em; color: ${isPending ? '#ffc107' : 'green'}">(${issue.status})</span></h3>
                <p><strong>Category:</strong> ${issue.category} | <strong>Location:</strong> ${issue.city}</p>
                <p>${issue.description}</p>
                <p class="issue-meta">Reported on: ${issue.date}</p>
            </div>
            <div class="issue-actions">
                <button class="btn btn-warning" onclick="editIssue(${issue.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteIssue(${issue.id})">Delete</button>
            </div>
        `;
        issuesList.appendChild(card);
    });
}

function filterIssues() {
    loadDashboard();
}

function editIssue(id) {
    window.location.href = `report.html?id=${id}`;
}

function deleteIssue(id) {
    if (confirm('Are you sure you want to delete this issue?')) {
        let issues = getIssues();
        issues = issues.filter(i => i.id != id);
        saveIssues(issues);
        loadDashboard(); 
    }
}
