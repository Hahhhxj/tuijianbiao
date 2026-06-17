document.addEventListener('DOMContentLoaded', function() {
    loadSubmittedForms();
    setupEventListeners();
});

function loadSubmittedForms() {
    const submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    displayForms(submittedForms);
    updateStats(submittedForms);
}

function displayForms(forms) {
    const tableBody = document.getElementById('tableBody');
    const emptyState = document.getElementById('emptyState');
    
    if (forms.length === 0) {
        tableBody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    tableBody.innerHTML = forms.map((form, index) => `
        <tr>
            <td><input type="checkbox" class="form-checkbox" value="${form.submitId}" onchange="updateSelectedCount()"></td>
            <td>${index + 1}</td>
            <td>${form.submitTime || '-'}</td>
            <td>${form.name || '-'}</td>
            <td>${form.gender || '-'}</td>
            <td>${form.phone || '-'}</td>
            <td>${form.workUnit || '-'}</td>
            <td>${form.specialty || '-'}</td>
            <td>
                <button class="btn btn-view" onclick="viewDetail('${form.submitId}')">查看</button>
                <button class="btn btn-upload" onclick="showSealUpload('${form.submitId}')">上传公章</button>
                <button class="btn btn-delete" onclick="deleteForm('${form.submitId}')">删除</button>
            </td>
        </tr>
    `).join('');
}

function updateStats(forms) {
    const totalCount = forms.length;
    const today = new Date().toLocaleDateString('zh-CN');
    const todayCount = forms.filter(form => {
        return form.submitTime && form.submitTime.includes(today.split('/')[0]);
    }).length;
    
    document.getElementById('totalCount').textContent = totalCount;
    document.getElementById('todayCount').textContent = todayCount;
}

function setupEventListeners() {
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('detailModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });
    
    document.getElementById('searchBtn').addEventListener('click', searchForms);
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchForms();
        }
    });
    
    document.getElementById('resetBtn').addEventListener('click', resetFilters);
    document.getElementById('advancedBtn').addEventListener('click', toggleAdvancedPanel);
    document.getElementById('exportBtn').addEventListener('click', toggleExportMenu);
    
    document.querySelectorAll('.export-option').forEach(option => {
        option.addEventListener('click', function(e) {
            const format = this.dataset.format;
            const action = this.dataset.action;
            
            if (action === 'selected') {
                exportSelectedData(format);
            } else {
                exportData(format);
            }
            
            document.getElementById('exportOptions').classList.remove('active');
        });
    });
    
    document.addEventListener('click', function(e) {
        const dropdown = document.querySelector('.export-dropdown');
        if (!dropdown.contains(e.target)) {
            document.getElementById('exportOptions').classList.remove('active');
        }
    });
    
    document.getElementById('filterGender').addEventListener('change', searchForms);
    document.getElementById('filterEducation').addEventListener('change', searchForms);
    document.getElementById('filterPolitical').addEventListener('change', searchForms);
    document.getElementById('filterHealth').addEventListener('change', searchForms);
    document.getElementById('filterWorkYearsMin').addEventListener('change', searchForms);
    document.getElementById('filterWorkYearsMax').addEventListener('change', searchForms);
    document.getElementById('filterDateStart').addEventListener('change', searchForms);
    document.getElementById('filterDateEnd').addEventListener('change', searchForms);
    document.getElementById('filterTrack').addEventListener('input', searchForms);
    document.getElementById('filterMajor').addEventListener('input', searchForms);
}

function viewDetail(submitId) {
    const submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    const form = submittedForms.find(f => f.submitId === submitId);
    
    if (!form) {
        alert('未找到表单数据');
        return;
    }
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = generateDetailHTML(form);
    
    document.getElementById('detailModal').classList.add('active');
}

function generateDetailHTML(form) {
    let html = `
        <div class="submit-info">
            <strong>提交时间：</strong>${form.submitTime || '-'}
        </div>
        
        <div class="detail-section">
            <h3>申请信息</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>申请赛道</label>
                    <span>${form.applyTrack || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>专业大类</label>
                    <span>${form.majorCategory || '-'}</span>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>基本信息</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>姓名</label>
                    <span>${form.name || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>性别</label>
                    <span>${form.gender || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>民族</label>
                    <span>${form.ethnicity || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>出生年月</label>
                    <span>${form.birthDate || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>手机号</label>
                    <span>${form.phone || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>政治面貌</label>
                    <span>${form.politicalStatus || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>学历/学位</label>
                    <span>${form.education || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>身体状况</label>
                    <span>${form.healthStatus || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>电子邮箱</label>
                    <span>${form.email || '-'}</span>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>工作信息</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>工作单位</label>
                    <span>${form.workUnit || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>工作年限</label>
                    <span>${form.workYears ? form.workYears + '年' : '-'}</span>
                </div>
                <div class="detail-item">
                    <label>职务</label>
                    <span>${form.position || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>擅长专业方向</label>
                    <span>${form.specialty || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>职称</label>
                    <span>${form.title || '-'}</span>
                </div>
                <div class="detail-item">
                    <label>身份证</label>
                    <span>${form.idCard || '-'}</span>
                </div>
            </div>
        </div>
    `;
    
    if (form.activityRows && form.activityRows.length > 0) {
        html += `
            <div class="detail-section">
                <h3>近五年参与技能竞赛专家活动情况</h3>
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>年份</th>
                            <th>赛项/赛道名称</th>
                            <th>竞赛类别</th>
                            <th>担任职务</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${form.activityRows.map(row => `
                            <tr>
                                <td>${row.year || '-'}</td>
                                <td>${row.name || '-'}</td>
                                <td>${row.type || '-'}</td>
                                <td>${row.role || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
    
    html += `
        <div class="detail-section">
            <h3>获得的表彰或荣誉称号</h3>
            <div class="detail-textarea">${form.honors || '-'}</div>
        </div>
        
        <div class="detail-section">
            <h3>专家所在单位意见</h3>
            <div class="detail-textarea">${form.unitOpinion || '-'}</div>
            <div style="margin-top: 10px; text-align: center;">
                公章：${form.unitSeal ? `<img src="${form.unitSeal}" alt="单位公章" style="max-width: 120px; max-height: 120px; vertical-align: middle;">` : '未上传'} &nbsp;&nbsp; ${form.unitYear ? form.unitYear + '年' : ''} ${form.unitMonth ? form.unitMonth + '月' : ''} ${form.unitDay ? form.unitDay + '日' : ''}
            </div>
        </div>
        
        <div class="detail-section">
            <h3>西红市教育研究院专业（学科）意见</h3>
            <div class="detail-textarea">${form.instituteOpinion || '-'}</div>
            <div style="margin-top: 10px; text-align: center;">
                推荐教研员（签名）：&nbsp;&nbsp; ${form.instituteYear ? form.instituteYear + '年' : ''} ${form.instituteMonth ? form.instituteMonth + '月' : ''} ${form.instituteDay ? form.instituteDay + '日' : ''}
            </div>
        </div>
        
        <div class="detail-section">
            <h3>西红市教育研究院分管部门意见</h3>
            <div class="detail-textarea">${form.deptOpinion || '-'}</div>
            <div style="margin-top: 10px; text-align: center;">
                部门主任（签名）：&nbsp;&nbsp; ${form.deptYear ? form.deptYear + '年' : ''} ${form.deptMonth ? form.deptMonth + '月' : ''} ${form.deptDay ? form.deptDay + '日' : ''}
            </div>
        </div>
        
        <div class="detail-section">
            <h3>西红市教育研究院意见</h3>
            <div class="detail-textarea">${form.finalOpinion || '-'}</div>
            <div style="margin-top: 10px; text-align: center;">
                公章：${form.instituteSeal ? `<img src="${form.instituteSeal}" alt="研究院公章" style="max-width: 120px; max-height: 120px; vertical-align: middle;">` : '未上传'} &nbsp;&nbsp; ${form.finalYear ? form.finalYear + '年' : ''} ${form.finalMonth ? form.finalMonth + '月' : ''} ${form.finalDay ? form.finalDay + '日' : ''}
            </div>
        </div>
    `;
    
    return html;
}

function closeModal() {
    document.getElementById('detailModal').classList.remove('active');
}

function deleteForm(submitId) {
    if (!confirm('确定要删除这条记录吗？删除后无法恢复。')) {
        return;
    }
    
    let submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    submittedForms = submittedForms.filter(f => f.submitId !== submitId);
    localStorage.setItem('submittedForms', JSON.stringify(submittedForms));
    
    loadSubmittedForms();
    alert('删除成功');
}

function searchForms() {
    const keyword = document.getElementById('searchInput').value.toLowerCase().trim();
    const searchField = document.getElementById('searchField').value;
    const submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    
    let filteredForms = [...submittedForms];
    
    if (keyword) {
        filteredForms = filteredForms.filter(form => {
            if (searchField === 'all') {
                return (form.name && form.name.toLowerCase().includes(keyword)) ||
                       (form.workUnit && form.workUnit.toLowerCase().includes(keyword)) ||
                       (form.phone && form.phone.includes(keyword)) ||
                       (form.specialty && form.specialty.toLowerCase().includes(keyword)) ||
                       (form.title && form.title.toLowerCase().includes(keyword));
            } else {
                const fieldValue = form[searchField];
                if (searchField === 'phone') {
                    return fieldValue && fieldValue.includes(keyword);
                }
                return fieldValue && String(fieldValue).toLowerCase().includes(keyword);
            }
        });
    }
    
    const filterGender = document.getElementById('filterGender').value;
    if (filterGender) {
        filteredForms = filteredForms.filter(form => form.gender === filterGender);
    }
    
    const filterEducation = document.getElementById('filterEducation').value;
    if (filterEducation) {
        filteredForms = filteredForms.filter(form => form.education && form.education.includes(filterEducation));
    }
    
    const filterPolitical = document.getElementById('filterPolitical').value;
    if (filterPolitical) {
        filteredForms = filteredForms.filter(form => form.politicalStatus === filterPolitical);
    }
    
    const filterHealth = document.getElementById('filterHealth').value;
    if (filterHealth) {
        filteredForms = filteredForms.filter(form => form.healthStatus === filterHealth);
    }
    
    const filterWorkYearsMin = parseInt(document.getElementById('filterWorkYearsMin').value);
    const filterWorkYearsMax = parseInt(document.getElementById('filterWorkYearsMax').value);
    if (!isNaN(filterWorkYearsMin)) {
        filteredForms = filteredForms.filter(form => {
            const years = parseInt(form.workYears);
            return !isNaN(years) && years >= filterWorkYearsMin;
        });
    }
    if (!isNaN(filterWorkYearsMax)) {
        filteredForms = filteredForms.filter(form => {
            const years = parseInt(form.workYears);
            return !isNaN(years) && years <= filterWorkYearsMax;
        });
    }
    
    const filterDateStart = document.getElementById('filterDateStart').value;
    const filterDateEnd = document.getElementById('filterDateEnd').value;
    if (filterDateStart) {
        filteredForms = filteredForms.filter(form => {
            if (!form.submitTime) return false;
            const submitDate = new Date(form.submitTime.replace(/\//g, '-'));
            const startDate = new Date(filterDateStart);
            return submitDate >= startDate;
        });
    }
    if (filterDateEnd) {
        filteredForms = filteredForms.filter(form => {
            if (!form.submitTime) return false;
            const submitDate = new Date(form.submitTime.replace(/\//g, '-'));
            const endDate = new Date(filterDateEnd);
            return submitDate <= endDate;
        });
    }
    
    const filterTrack = document.getElementById('filterTrack').value.toLowerCase().trim();
    if (filterTrack) {
        filteredForms = filteredForms.filter(form => 
            form.applyTrack && form.applyTrack.toLowerCase().includes(filterTrack)
        );
    }
    
    const filterMajor = document.getElementById('filterMajor').value.toLowerCase().trim();
    if (filterMajor) {
        filteredForms = filteredForms.filter(form => 
            form.majorCategory && form.majorCategory.toLowerCase().includes(filterMajor)
        );
    }
    
    displayForms(filteredForms);
    updateSearchSummary(filteredForms.length, submittedForms.length);
}

function toggleAdvancedPanel() {
    const panel = document.getElementById('advancedPanel');
    const btn = document.getElementById('advancedBtn');
    panel.classList.toggle('active');
    btn.textContent = panel.classList.contains('active') ? '收起高级搜索' : '高级搜索';
}

function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('searchField').value = 'all';
    document.getElementById('filterGender').value = '';
    document.getElementById('filterEducation').value = '';
    document.getElementById('filterPolitical').value = '';
    document.getElementById('filterHealth').value = '';
    document.getElementById('filterWorkYearsMin').value = '';
    document.getElementById('filterWorkYearsMax').value = '';
    document.getElementById('filterDateStart').value = '';
    document.getElementById('filterDateEnd').value = '';
    document.getElementById('filterTrack').value = '';
    document.getElementById('filterMajor').value = '';
    
    const panel = document.getElementById('advancedPanel');
    if (panel.classList.contains('active')) {
        panel.classList.remove('active');
        document.getElementById('advancedBtn').textContent = '高级搜索';
    }
    
    loadSubmittedForms();
}

function updateSearchSummary(filteredCount, totalCount) {
    const summary = document.getElementById('searchSummary');
    if (filteredCount === totalCount) {
        summary.textContent = '';
    } else {
        summary.textContent = `搜索结果：共找到 ${filteredCount} 条记录（总 ${totalCount} 条）`;
    }
}

function toggleExportMenu() {
    const options = document.getElementById('exportOptions');
    options.classList.toggle('active');
}

function exportData(format) {
    const submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    
    if (submittedForms.length === 0) {
        alert('暂无数据可导出');
        return;
    }
    
    if (format === 'csv') {
        exportToCSV(submittedForms);
    } else if (format === 'pdf') {
        exportToPDF(submittedForms);
    } else if (format === 'word') {
        exportToWord(submittedForms);
    }
}

function exportSelectedData(format) {
    const checkboxes = document.querySelectorAll('.form-checkbox:checked');
    if (checkboxes.length === 0) {
        alert('请先选择要导出的记录');
        return;
    }
    
    const selectedIds = Array.from(checkboxes).map(cb => cb.value);
    const submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    const selectedForms = submittedForms.filter(f => selectedIds.includes(f.submitId));
    
    if (format === 'csv') {
        exportToCSV(selectedForms);
    } else if (format === 'pdf') {
        exportToPDF(selectedForms);
    } else if (format === 'word') {
        exportToWord(selectedForms);
    }
}

function exportToCSV(submittedForms) {
    let csv = '序号,提交时间,姓名,性别,民族,出生年月,手机号,政治面貌,学历/学位,身体状况,电子邮箱,工作单位,工作年限,职务,擅长专业方向,职称,身份证\n';
    
    submittedForms.forEach((form, index) => {
        csv += `${index + 1},"${form.submitTime || ''}","${form.name || ''}","${form.gender || ''}","${form.ethnicity || ''}","${form.birthDate || ''}","${form.phone || ''}","${form.politicalStatus || ''}","${form.education || ''}","${form.healthStatus || ''}","${form.email || ''}","${form.workUnit || ''}","${form.workYears || ''}","${form.position || ''}","${form.specialty || ''}","${form.title || ''}","${form.idCard || ''}"\n`;
    });
    
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, `专家库推荐表_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`);
}

function exportToPDF(submittedForms) {
    let content = `
        <style>
            @media print {
                body { font-family: 'Microsoft YaHei', SimHei, sans-serif; margin: 20px; }
                table { border-collapse: collapse; width: 100%; margin-bottom: 15px; }
                th, td { border: 1px solid #000; padding: 8px; text-align: center; font-size: 12px; }
                th { background-color: #f0f0f0; }
                h1 { text-align: center; font-size: 18px; margin-bottom: 20px; }
                .section { margin-bottom: 20px; }
                .section-title { font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #000; padding-bottom: 5px; }
                .page-break { page-break-after: always; }
                .print-hide { display: none; }
            }
            body { font-family: 'Microsoft YaHei', SimHei, sans-serif; }
            table { border-collapse: collapse; width: 100%; margin-bottom: 15px; }
            th, td { border: 1px solid #000; padding: 8px; text-align: center; font-size: 12px; }
            th { background-color: #f0f0f0; }
            h1 { text-align: center; font-size: 18px; margin-bottom: 20px; }
            .section { margin-bottom: 20px; }
            .section-title { font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #000; padding-bottom: 5px; }
        </style>
    `;
    
    submittedForms.forEach((form, index) => {
        content += `
            <h1>西红市职业院校技能大赛专家库人选推荐表</h1>
            
            <div class="section">
                <table>
                    <tr><th colspan="2">申请信息</th></tr>
                    <tr><td style="width: 30%;">申请赛道</td><td>${form.applyTrack || '-'}</td></tr>
                    <tr><td>专业大类</td><td>${form.majorCategory || '-'}</td></tr>
                </table>
            </div>
            
            <div class="section">
                <table>
                    <tr><th colspan="4">基本信息</th></tr>
                    <tr><td>姓名</td><td>${form.name || '-'}</td><td>性别</td><td>${form.gender || '-'}</td></tr>
                    <tr><td>民族</td><td>${form.ethnicity || '-'}</td><td>出生年月</td><td>${form.birthDate || '-'}</td></tr>
                    <tr><td>手机号</td><td>${form.phone || '-'}</td><td>政治面貌</td><td>${form.politicalStatus || '-'}</td></tr>
                    <tr><td>学历/学位</td><td>${form.education || '-'}</td><td>身体状况</td><td>${form.healthStatus || '-'}</td></tr>
                    <tr><td>电子邮箱</td><td colspan="3">${form.email || '-'}</td></tr>
                </table>
            </div>
            
            <div class="section">
                <table>
                    <tr><th colspan="4">工作信息</th></tr>
                    <tr><td>工作单位</td><td>${form.workUnit || '-'}</td><td>工作年限</td><td>${form.workYears ? form.workYears + '年' : '-'}</td></tr>
                    <tr><td>职务</td><td>${form.position || '-'}</td><td>职称</td><td>${form.title || '-'}</td></tr>
                    <tr><td>擅长专业方向</td><td colspan="3">${form.specialty || '-'}</td></tr>
                    <tr><td>身份证号</td><td colspan="3">${form.idCard || '-'}</td></tr>
                </table>
            </div>
            
            <div class="section">
                <div class="section-title">近五年参与技能竞赛专家活动情况</div>
                <table>
                    <tr><th>年份</th><th>赛项/赛道名称</th><th>竞赛类别</th><th>担任职务</th></tr>
        `;
        
        if (form.activityRows && form.activityRows.length > 0) {
            form.activityRows.forEach(row => {
                content += `
                    <tr>
                        <td>${row.year || '-'}</td>
                        <td>${row.name || '-'}</td>
                        <td>${row.type || '-'}</td>
                        <td>${row.role || '-'}</td>
                    </tr>
                `;
            });
        } else {
            content += '<tr><td colspan="4">-</td></tr>';
        }
        
        content += `
                </table>
            </div>
            
            <div class="section">
                <div class="section-title">获得的表彰或荣誉称号</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 60px;">${form.honors || '-'}</p>
            </div>
            
            <div class="section">
                <div class="section-title">专家所在单位意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.unitOpinion || '-'}</p>
                <div style="text-align: right; margin-top: 10px;">
                    <span style="margin-right: 20px;">公章：${form.unitSeal ? `<img src="${form.unitSeal}" style="max-width: 80px; max-height: 80px; vertical-align: middle;" />` : ''}</span>
                    ${form.unitYear || ''}年${form.unitMonth || ''}月${form.unitDay || ''}日
                </div>
            </div>
            
            <div class="section">
                <div class="section-title">西红市教育研究院专业（学科）意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.instituteOpinion || '-'}</p>
                <p style="text-align: right; margin-top: 10px;">推荐教研员（签名）：&nbsp;&nbsp; ${form.instituteYear || ''}年${form.instituteMonth || ''}月${form.instituteDay || ''}日</p>
            </div>
            
            <div class="section">
                <div class="section-title">西红市教育研究院分管部门意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.deptOpinion || '-'}</p>
                <p style="text-align: right; margin-top: 10px;">部门主任（签名）：&nbsp;&nbsp; ${form.deptYear || ''}年${form.deptMonth || ''}月${form.deptDay || ''}日</p>
            </div>
            
            <div class="section">
                <div class="section-title">西红市教育研究院意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.finalOpinion || '-'}</p>
                <div style="text-align: right; margin-top: 10px;">
                    <span style="margin-right: 20px;">公章：${form.instituteSeal ? `<img src="${form.instituteSeal}" style="max-width: 80px; max-height: 80px; vertical-align: middle;" />` : ''}</span>
                    ${form.finalYear || ''}年${form.finalMonth || ''}月${form.finalDay || ''}日
                </div>
            </div>
            
            <p style="font-size: 12px; color: #666; margin-top: 20px;">提交时间：${form.submitTime || '-'}</p>
        `;
        
        if (index < submittedForms.length - 1) {
            content += '<div class="page-break"></div>';
        }
    });
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(content);
    printWindow.document.close();
    
    printWindow.onload = function() {
        setTimeout(function() {
            alert('请在弹出的打印对话框中选择"另存为PDF"或"Microsoft Print to PDF"来保存文件');
            printWindow.print();
        }, 500);
    };
}

function exportToWord(submittedForms) {
    let content = `
        <!DOCTYPE html>
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
        <head>
            <meta charset="utf-8">
            <title>专家库推荐表</title>
            <style>
                body { font-family: 'Microsoft YaHei', SimHei, sans-serif; }
                table { border-collapse: collapse; width: 100%; margin-bottom: 15px; }
                th, td { border: 1px solid #000; padding: 8px; text-align: center; font-size: 12px; }
                th { background-color: #f0f0f0; }
                h1 { text-align: center; font-size: 18px; margin-bottom: 20px; }
                .section { margin-bottom: 20px; }
                .section-title { font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #000; padding-bottom: 5px; }
            </style>
        </head>
        <body>
    `;
    
    submittedForms.forEach((form, index) => {
        content += `
            <h1>西红市职业院校技能大赛专家库人选推荐表</h1>
            
            <div class="section">
                <table>
                    <tr><th colspan="2">申请信息</th></tr>
                    <tr><td style="width: 30%;">申请赛道</td><td>${form.applyTrack || '-'}</td></tr>
                    <tr><td>专业大类</td><td>${form.majorCategory || '-'}</td></tr>
                </table>
            </div>
            
            <div class="section">
                <table>
                    <tr><th colspan="4">基本信息</th></tr>
                    <tr><td>姓名</td><td>${form.name || '-'}</td><td>性别</td><td>${form.gender || '-'}</td></tr>
                    <tr><td>民族</td><td>${form.ethnicity || '-'}</td><td>出生年月</td><td>${form.birthDate || '-'}</td></tr>
                    <tr><td>手机号</td><td>${form.phone || '-'}</td><td>政治面貌</td><td>${form.politicalStatus || '-'}</td></tr>
                    <tr><td>学历/学位</td><td>${form.education || '-'}</td><td>身体状况</td><td>${form.healthStatus || '-'}</td></tr>
                    <tr><td>电子邮箱</td><td colspan="3">${form.email || '-'}</td></tr>
                </table>
            </div>
            
            <div class="section">
                <table>
                    <tr><th colspan="4">工作信息</th></tr>
                    <tr><td>工作单位</td><td>${form.workUnit || '-'}</td><td>工作年限</td><td>${form.workYears ? form.workYears + '年' : '-'}</td></tr>
                    <tr><td>职务</td><td>${form.position || '-'}</td><td>职称</td><td>${form.title || '-'}</td></tr>
                    <tr><td>擅长专业方向</td><td colspan="3">${form.specialty || '-'}</td></tr>
                    <tr><td>身份证号</td><td colspan="3">${form.idCard || '-'}</td></tr>
                </table>
            </div>
            
            <div class="section">
                <div class="section-title">近五年参与技能竞赛专家活动情况</div>
                <table>
                    <tr><th>年份</th><th>赛项/赛道名称</th><th>竞赛类别</th><th>担任职务</th></tr>
        `;
        
        if (form.activityRows && form.activityRows.length > 0) {
            form.activityRows.forEach(row => {
                content += `
                    <tr>
                        <td>${row.year || '-'}</td>
                        <td>${row.name || '-'}</td>
                        <td>${row.type || '-'}</td>
                        <td>${row.role || '-'}</td>
                    </tr>
                `;
            });
        } else {
            content += '<tr><td colspan="4">-</td></tr>';
        }
        
        content += `
                </table>
            </div>
            
            <div class="section">
                <div class="section-title">获得的表彰或荣誉称号</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 60px;">${form.honors || '-'}</p>
            </div>
            
            <div class="section">
                <div class="section-title">专家所在单位意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.unitOpinion || '-'}</p>
                <div style="text-align: right; margin-top: 10px;">
                    <span style="margin-right: 20px;">公章：${form.unitSeal ? `<img src="${form.unitSeal}" style="max-width: 80px; max-height: 80px; vertical-align: middle;" />` : ''}</span>
                    ${form.unitYear || ''}年${form.unitMonth || ''}月${form.unitDay || ''}日
                </div>
            </div>
            
            <div class="section">
                <div class="section-title">西红市教育研究院专业（学科）意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.instituteOpinion || '-'}</p>
                <p style="text-align: right; margin-top: 10px;">推荐教研员（签名）：&nbsp;&nbsp; ${form.instituteYear || ''}年${form.instituteMonth || ''}月${form.instituteDay || ''}日</p>
            </div>
            
            <div class="section">
                <div class="section-title">西红市教育研究院分管部门意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.deptOpinion || '-'}</p>
                <p style="text-align: right; margin-top: 10px;">部门主任（签名）：&nbsp;&nbsp; ${form.deptYear || ''}年${form.deptMonth || ''}月${form.deptDay || ''}日</p>
            </div>
            
            <div class="section">
                <div class="section-title">西红市教育研究院意见</div>
                <p style="padding: 10px; border: 1px solid #000; min-height: 80px;">${form.finalOpinion || '-'}</p>
                <div style="text-align: right; margin-top: 10px;">
                    <span style="margin-right: 20px;">公章：${form.instituteSeal ? `<img src="${form.instituteSeal}" style="max-width: 80px; max-height: 80px; vertical-align: middle;" />` : ''}</span>
                    ${form.finalYear || ''}年${form.finalMonth || ''}月${form.finalDay || ''}日
                </div>
            </div>
            
            <p style="font-size: 12px; color: #666; margin-top: 20px;">提交时间：${form.submitTime || '-'}</p>
        `;
        
        if (index < submittedForms.length - 1) {
            content += '<br clear="all" style="page-break-before: always;">';
        }
    });
    
    content += '</body></html>';
    
    const blob = new Blob(['\ufeff' + content], { type: 'application/msword' });
    downloadFile(blob, `专家库推荐表_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.doc`);
}

function downloadFile(blob, filename) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

let currentFormId = null;
let unitSealData = null;
let instituteSealData = null;

function showSealUpload(submitId) {
    currentFormId = submitId;
    unitSealData = null;
    instituteSealData = null;
    
    const submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    const form = submittedForms.find(f => f.submitId === submitId);
    
    document.getElementById('unitSealPreview').innerHTML = '<span class="upload-icon">📷</span>';
    document.getElementById('instituteSealPreview').innerHTML = '<span class="upload-icon">📷</span>';
    document.getElementById('deleteUnitSeal').style.display = 'none';
    document.getElementById('deleteInstituteSeal').style.display = 'none';
    
    if (form && form.unitSeal) {
        document.getElementById('unitSealPreview').innerHTML = `<img src="${form.unitSeal}" alt="单位公章">`;
        document.getElementById('unitSealPreview').parentElement.classList.add('has-image');
        document.getElementById('deleteUnitSeal').style.display = 'block';
        unitSealData = form.unitSeal;
    }
    
    if (form && form.instituteSeal) {
        document.getElementById('instituteSealPreview').innerHTML = `<img src="${form.instituteSeal}" alt="研究院公章">`;
        document.getElementById('instituteSealPreview').parentElement.classList.add('has-image');
        document.getElementById('deleteInstituteSeal').style.display = 'block';
        instituteSealData = form.instituteSeal;
    }
    
    document.getElementById('sealModal').classList.add('active');
}

function handleSealUpload(type) {
    const fileInput = type === 'unit' ? document.getElementById('unitSealFile') : document.getElementById('instituteSealFile');
    const preview = type === 'unit' ? document.getElementById('unitSealPreview') : document.getElementById('instituteSealPreview');
    const deleteBtn = type === 'unit' ? document.getElementById('deleteUnitSeal') : document.getElementById('deleteInstituteSeal');
    
    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="${type === 'unit' ? '单位公章' : '研究院公章'}">`;
            preview.parentElement.classList.add('has-image');
            deleteBtn.style.display = 'block';
            
            if (type === 'unit') {
                unitSealData = e.target.result;
            } else {
                instituteSealData = e.target.result;
            }
        };
        
        reader.readAsDataURL(fileInput.files[0]);
    }
}

function deleteSeal(type) {
    const preview = type === 'unit' ? document.getElementById('unitSealPreview') : document.getElementById('instituteSealPreview');
    const deleteBtn = type === 'unit' ? document.getElementById('deleteUnitSeal') : document.getElementById('deleteInstituteSeal');
    
    preview.innerHTML = '<span class="upload-icon">📷</span>';
    preview.parentElement.classList.remove('has-image');
    deleteBtn.style.display = 'none';
    
    if (type === 'unit') {
        unitSealData = null;
    } else {
        instituteSealData = null;
    }
}

function saveSeals() {
    if (!currentFormId) return;
    
    let submittedForms = JSON.parse(localStorage.getItem('submittedForms') || '[]');
    const formIndex = submittedForms.findIndex(f => f.submitId === currentFormId);
    
    if (formIndex !== -1) {
        if (unitSealData !== null) {
            submittedForms[formIndex].unitSeal = unitSealData;
        }
        if (instituteSealData !== null) {
            submittedForms[formIndex].instituteSeal = instituteSealData;
        }
        
        localStorage.setItem('submittedForms', JSON.stringify(submittedForms));
        alert('公章保存成功！');
        closeSealModal();
    }
}

function closeSealModal() {
    document.getElementById('sealModal').classList.remove('active');
    currentFormId = null;
    unitSealData = null;
    instituteSealData = null;
}

function toggleSelectAll() {
    const checkboxes = document.querySelectorAll('.form-checkbox');
    const selectAll = document.getElementById('selectAll');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
    
    updateSelectedCount();
}

function updateSelectedCount() {
    const checkboxes = document.querySelectorAll('.form-checkbox:checked');
    document.getElementById('selectedCount').textContent = `已选择 ${checkboxes.length} 条`;
}
