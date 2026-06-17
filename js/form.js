document.addEventListener('DOMContentLoaded', function() {
    loadFormData();
    setupEventListeners();
    
    // 检查表单是否已提交
    if (localStorage.getItem('formSubmitted') === 'true') {
        lockForm();
        const statusBar = document.getElementById('statusBar');
        const statusText = document.getElementById('statusText');
        statusBar.style.display = 'block';
        statusText.textContent = '✓ 表单已成功提交，提交后不可修改';
    }
});

function loadFormData() {
    const savedData = localStorage.getItem('recommendFormData');
    if (savedData) {
        const data = JSON.parse(savedData);
        populateForm(data);
    }
}

function populateForm(data) {
    Object.keys(data).forEach(key => {
        const elements = document.querySelectorAll(`[name="${key}"]`);
        elements.forEach(element => {
            if (element.type === 'radio' || element.type === 'checkbox') {
                element.checked = element.value === data[key];
            } else {
                element.value = data[key] || '';
            }
        });
    });

    // 处理活动表格数据
    if (data.activityRows) {
        const tbody = document.querySelector('#activityTable');
        tbody.innerHTML = '';
        data.activityRows.forEach((row, index) => {
            addTableRow(row, index > 0);
        });
    }
}

function setupEventListeners() {
    // 添加行按钮
    document.getElementById('addRowBtn').addEventListener('click', function() {
        addTableRow();
    });

    // 删除行按钮（动态绑定）
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('delete-row-btn')) {
            const row = e.target.closest('tr');
            const tbody = row.parentElement;
            if (tbody.children.length > 1) {
                row.remove();
            } else {
                alert('至少保留一行数据');
            }
        }
    });

    // 表单提交
    document.getElementById('recommendForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitForm();
    });

    // 重置表单
    document.getElementById('resetBtn').addEventListener('click', function() {
        if (confirm('确定要重置表单吗？所有填写的数据将被清空。')) {
            document.getElementById('recommendForm').reset();
            localStorage.removeItem('recommendFormData');
            const tbody = document.querySelector('#activityTable');
            tbody.innerHTML = `
                <tr>
                    <td><input type="text" name="activityYear[]" placeholder="YYYY"></td>
                    <td><input type="text" name="activityName[]"></td>
                    <td>
                        <select name="activityType[]">
                            <option value="">请选择</option>
                            <option value="市赛">市赛</option>
                            <option value="省赛">省赛</option>
                            <option value="国赛">国赛</option>
                        </select>
                    </td>
                    <td><input type="text" name="activityRole[]"></td>
                    <td></td>
                </tr>
            `;
        }
    });

    // 新建表单
    document.getElementById('newFormBtn').addEventListener('click', function() {
        if (confirm('确定要新建表单吗？当前表单数据将被清空，您可以开始填写新的推荐表。')) {
            resetForm();
        }
    });

    // 自动保存
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('change', saveFormData);
        input.addEventListener('input', saveFormData);
    });
}

function addTableRow(data = {}, showDelete = true) {
    const tbody = document.querySelector('#activityTable');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td><input type="text" name="activityYear[]" placeholder="YYYY" value="${data.year || ''}"></td>
        <td><input type="text" name="activityName[]" value="${data.name || ''}"></td>
        <td>
            <select name="activityType[]">
                <option value="">请选择</option>
                <option value="市赛" ${data.type === '市赛' ? 'selected' : ''}>市赛</option>
                <option value="省赛" ${data.type === '省赛' ? 'selected' : ''}>省赛</option>
                <option value="国赛" ${data.type === '国赛' ? 'selected' : ''}>国赛</option>
            </select>
        </td>
        <td><input type="text" name="activityRole[]" value="${data.role || ''}"></td>
        <td>${showDelete ? '<button type="button" class="delete-row-btn">删除</button>' : ''}</td>
    `;
    tbody.appendChild(row);
    
    // 为新添加的输入框添加自动保存事件
    const newInputs = row.querySelectorAll('input, select');
    newInputs.forEach(input => {
        input.addEventListener('change', saveFormData);
        input.addEventListener('input', saveFormData);
    });
}

function saveFormData() {
    if (localStorage.getItem('formSubmitted') === 'true') {
        return;
    }
    
    const formData = {};
    const form = document.getElementById('recommendForm');
    const inputs = form.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
        if (input.name && !input.name.endsWith('[]')) {
            if (input.type === 'radio') {
                if (input.checked) {
                    formData[input.name] = input.value;
                }
            } else if (input.type === 'checkbox') {
                formData[input.name] = input.checked;
            } else {
                formData[input.name] = input.value;
            }
        }
    });

    // 处理活动表格数据
    const activityRows = [];
    const activityTableRows = document.querySelectorAll('#activityTable tr');
    activityTableRows.forEach(row => {
        const yearInput = row.querySelector('input[name="activityYear[]"]');
        const nameInput = row.querySelector('input[name="activityName[]"]');
        const typeSelect = row.querySelector('select[name="activityType[]"]');
        const roleInput = row.querySelector('input[name="activityRole[]"]');
        
        activityRows.push({
            year: yearInput ? yearInput.value : '',
            name: nameInput ? nameInput.value : '',
            type: typeSelect ? typeSelect.value : '',
            role: roleInput ? roleInput.value : ''
        });
    });
    formData.activityRows = activityRows;

    localStorage.setItem('recommendFormData', JSON.stringify(formData));
}

function submitForm() {
    if (!validateForm()) {
        return;
    }
    
    if (confirm('确定要提交申请吗？提交后将无法修改。')) {
        saveFormData();
        localStorage.setItem('formSubmitted', 'true');
        
        const formData = JSON.parse(localStorage.getItem('recommendFormData'));
        formData.submitTime = new Date().toLocaleString('zh-CN');
        formData.submitId = Date.now().toString();
        
        let submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
        submittedForms.push(formData);
        localStorage.setItem('submittedForms', JSON.stringify(submittedForms));
        
        lockForm();
        
        const statusBar = document.getElementById('statusBar');
        const statusText = document.getElementById('statusText');
        statusBar.style.display = 'block';
        statusText.textContent = '✓ 表单已成功提交，提交后不可修改';
        statusBar.classList.remove('warning-bar');
    }
}

function validateForm() {
    const requiredFields = ['applyTrack', 'majorCategory', 'name', 'gender', 'workUnit', 'specialty'];
    
    for (const fieldName of requiredFields) {
        const field = document.querySelector(`[name="${fieldName}"]`);
        if (field && !field.value.trim()) {
            alert(`请填写"${getFieldLabel(fieldName)}"`);
            field.focus();
            return false;
        }
    }
    
    // 验证手机号格式
    const phone = document.querySelector('[name="phone"]');
    if (phone.value && !/^1[3-9]\d{9}$/.test(phone.value)) {
        alert('请输入正确的11位手机号');
        phone.focus();
        return false;
    }
    
    // 验证身份证号格式
    const idCard = document.querySelector('[name="idCard"]');
    if (idCard.value && !/^\d{17}[\dXx]$/.test(idCard.value)) {
        alert('请输入正确的18位身份证号');
        idCard.focus();
        return false;
    }
    
    // 验证邮箱格式
    const email = document.querySelector('[name="email"]');
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        alert('请输入正确的邮箱地址');
        email.focus();
        return false;
    }
    
    return true;
}

function getFieldLabel(fieldName) {
    const labels = {
        applyTrack: '申请赛道',
        majorCategory: '专业大类',
        name: '姓名',
        gender: '性别',
        workUnit: '工作单位',
        specialty: '擅长专业方向'
    };
    return labels[fieldName] || fieldName;
}

function lockForm() {
    const container = document.querySelector('.container');
    container.classList.add('locked');
    
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.disabled = true;
    });
    
    document.getElementById('submitBtn').style.display = 'none';
    document.getElementById('resetBtn').style.display = 'none';
    document.getElementById('addRowBtn').style.display = 'none';
    document.getElementById('newFormBtn').style.display = 'inline-block';
}

function resetForm() {
    localStorage.removeItem('recommendFormData');
    localStorage.removeItem('formSubmitted');
    
    document.getElementById('recommendForm').reset();
    
    const tbody = document.querySelector('#activityTable');
    tbody.innerHTML = `
        <tr>
            <td><input type="text" name="activityYear[]" placeholder="YYYY"></td>
            <td><input type="text" name="activityName[]"></td>
            <td>
                <select name="activityType[]">
                    <option value="">请选择</option>
                    <option value="市赛">市赛</option>
                    <option value="省赛">省赛</option>
                    <option value="国赛">国赛</option>
                </select>
            </td>
            <td><input type="text" name="activityRole[]"></td>
            <td></td>
        </tr>
    `;
    
    const container = document.querySelector('.container');
    container.classList.remove('locked');
    
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.disabled = false;
    });
    
    document.getElementById('submitBtn').style.display = 'inline-block';
    document.getElementById('resetBtn').style.display = 'inline-block';
    document.getElementById('addRowBtn').style.display = 'inline-block';
    document.getElementById('newFormBtn').style.display = 'none';
    
    const statusBar = document.getElementById('statusBar');
    const statusText = document.getElementById('statusText');
    statusBar.style.display = 'none';
    statusText.textContent = '';
}
