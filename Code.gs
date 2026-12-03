// ============================================================================
// KAPITEL EINS SPRACHAKADEMIE - WEEKLY OPERATIONS REPORT BACKEND
// ============================================================================

// 1. الإعدادات الأساسية (هنحط رابط اللوجو من GitHub هنا في الخطوة الجاية)
const CONFIG = {
  OWNER_EMAIL: 'kapiteleins.1@gmail.com',
  LOGO_URL: '', // <-- ضع رابط اللوجو المباشر من GitHub هنا لاحقاً
  SHEET_NAME: 'Reports_Archive',
  SENDER_NAME: 'Mohamed Khaled',
  SENDER_TITLE: 'Administrative & Operations Lead',
  DEPARTMENT: 'Administration Department | Kapitel Eins Sprachakademie'
};

// 2. تشغيل واجهة الويب (Web App)
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Kapitel Eins | Weekly Operations Report')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 3. دالة إنشاء قالب الإيميل الاحترافي (HTML Executive Template)
function buildEmailHtml(data) {
  const navy = '#132238';
  const orange = '#F0643B';
  const cream = '#FAF4EB';
  const borderCol = '#E6DCCF';

  // حساب النسب المئوية للحجوزات
  const totalBookings = Number(data.totalBookings) || 0;
  const followUpBookings = Number(data.followUpBookings) || 0;
  const newBookings = Number(data.newBookings) || 0;
  const followUpPct = totalBookings > 0 ? Math.round((followUpBookings / totalBookings) * 100) : 0;
  const newPct = totalBookings > 0 ? Math.round((newBookings / totalBookings) * 100) : 0;
  const formattedRevenue = Number(data.totalRevenue || 0).toLocaleString('en-US');

  // تجهيز الهيدر باللوجو أو بديل أنيق لحين إضافة رابط GitHub
  const logoSection = CONFIG.LOGO_URL
    ? `<img src="${CONFIG.LOGO_URL}" alt="Kapitel Eins Logo" style="max-height: 75px; width: auto; display: block; margin: 0 auto 12px auto;">`
    : `<div style="display:inline-block; background:${orange}; color:#ffffff; font-weight:bold; font-size:20px; padding:8px 18px; border-radius:8px; letter-spacing:1px; margin-bottom:10px;">KAPITEL EINS</div>`;

  // بناء صفوف جدول السيشنات الملغية
  let cancelledRows = '';
  if (data.cancelledSessions && data.cancelledSessions.length > 0) {
    data.cancelledSessions.forEach(item => {
      cancelledRows += `
        <tr>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; font-weight:600; color:${navy};">${escapeHtml(item.instructor)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol};">${escapeHtml(item.group)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; white-space:nowrap;">${escapeHtml(item.datetime)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; direction:auto;">${escapeHtml(item.reason)}</td>
        </tr>`;
    });
  } else {
    cancelledRows = `<tr><td colspan="4" style="padding:14px; text-align:center; color:#2E7D32; font-weight:600;">No cancelled sessions recorded this week (0 Cancellations).</td></tr>`;
  }

  // بناء صفوف جدول الشكاوى والمشاكل
  let complaintsRows = '';
  if (data.complaints && data.complaints.length > 0) {
    data.complaints.forEach(item => {
      const isResolved = item.status === 'Resolved';
      const badgeBg = isResolved ? '#E8F5E9' : '#FFF3E0';
      const badgeColor = isResolved ? '#2E7D32' : '#E65100';
      complaintsRows += `
        <tr>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; font-weight:600; color:${navy}; direction:auto;">${escapeHtml(item.student)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; direction:auto;">${escapeHtml(item.issue)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; text-align:center;">
            <span style="background:${badgeBg}; color:${badgeColor}; padding:4px 10px; border-radius:12px; font-size:12px; font-weight:bold; display:inline-block;">${escapeHtml(item.status)}</span>
          </td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; direction:auto;">${escapeHtml(item.resolution)}</td>
        </tr>`;
    });
  } else {
    complaintsRows = `<tr><td colspan="4" style="padding:14px; text-align:center; color:#2E7D32; font-weight:600;">No student complaints or issues reported this week.</td></tr>`;
  }

  // بناء صفوف الجروبات ذات العدد المنخفض (تنبيه الماركتينج)
  let lowCapRows = '';
  if (data.lowCapacityGroups && data.lowCapacityGroups.length > 0) {
    data.lowCapacityGroups.forEach(item => {
      lowCapRows += `
        <tr>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; font-weight:600; color:${navy};">${escapeHtml(item.groupName)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol};">${escapeHtml(item.schedule)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; text-align:center; font-weight:bold; color:${orange};">${escapeHtml(item.currentCount)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; direction:auto;">${escapeHtml(item.marketingNote)}</td>
        </tr>`;
    });
  } else {
    lowCapRows = `<tr><td colspan="4" style="padding:14px; text-align:center; color:#666;">All active groups are currently at healthy capacity.</td></tr>`;
  }

  // بناء صفوف الجروبات المقترح فتحها الفترة القادمة
  let upcomingRows = '';
  if (data.upcomingGroups && data.upcomingGroups.length > 0) {
    data.upcomingGroups.forEach(item => {
      upcomingRows += `
        <tr>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; font-weight:600; color:${navy};">${escapeHtml(item.level)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol};">${escapeHtml(item.proposedSchedule)}</td>
          <td style="padding:10px 12px; border-bottom:1px solid ${borderCol}; direction:auto;">${escapeHtml(item.demandReason)}</td>
        </tr>`;
    });
  } else {
    upcomingRows = `<tr><td colspan="3" style="padding:14px; text-align:center; color:#666;">No new group launches scheduled for next week.</td></tr>`;
  }

  // الهيكل الكامل للإيميل
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
  </head>
  <body style="margin:0; padding:20px; background-color:#F3ECE1; font-family:'Segoe UI', Tahoma, Arial, sans-serif; color:#222222;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:760px; margin:0 auto; background-color:#FFFFFF; border-radius:14px; overflow:hidden; box-shadow:0 4px 20px rgba(19,34,56,0.12); border:1px solid ${borderCol};">
      
      <!-- HEADER -->
      <tr>
        <td style="background-color:${navy}; padding:28px 24px; text-align:center; border-bottom:4px solid ${orange};">
          ${logoSection}
          <h1 style="margin:0; color:#FFFFFF; font-size:22px; letter-spacing:0.5px; text-transform:uppercase;">Weekly Operations Report</h1>
          <p style="margin:6px 0 0 0; color:${cream}; font-size:14px; opacity:0.9;">Period: <strong>${escapeHtml(data.reportWeek)}</strong></p>
        </td>
      </tr>

      <!-- EXECUTIVE KPI SUMMARY BAR -->
      <tr>
        <td style="padding:22px 24px 10px 24px; background-color:${cream}; border-bottom:1px solid ${borderCol};">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="25%" style="padding:6px;">
                <div style="background:#FFFFFF; border-top:3px solid ${orange}; border-radius:8px; padding:12px 8px; text-align:center; box-shadow:0 2px 5px rgba(0,0,0,0.04);">
                  <div style="font-size:11px; color:#666; text-transform:uppercase; font-weight:700;">Total Leads</div>
                  <div style="font-size:22px; font-weight:800; color:${navy}; margin-top:4px;">${escapeHtml(data.totalLeads)}</div>
                </div>
              </td>
              <td width="25%" style="padding:6px;">
                <div style="background:#FFFFFF; border-top:3px solid ${navy}; border-radius:8px; padding:12px 8px; text-align:center; box-shadow:0 2px 5px rgba(0,0,0,0.04);">
                  <div style="font-size:11px; color:#666; text-transform:uppercase; font-weight:700;">Total Bookings</div>
                  <div style="font-size:22px; font-weight:800; color:${navy}; margin-top:4px;">${totalBookings}</div>
                </div>
              </td>
              <td width="25%" style="padding:6px;">
                <div style="background:#FFFFFF; border-top:3px solid #2E7D32; border-radius:8px; padding:12px 8px; text-align:center; box-shadow:0 2px 5px rgba(0,0,0,0.04);">
                  <div style="font-size:11px; color:#666; text-transform:uppercase; font-weight:700;">Revenue (EGP)</div>
                  <div style="font-size:19px; font-weight:800; color:#2E7D32; margin-top:6px;">${formattedRevenue}</div>
                </div>
              </td>
              <td width="25%" style="padding:6px;">
                <div style="background:#FFFFFF; border-top:3px solid #C62828; border-radius:8px; padding:12px 8px; text-align:center; box-shadow:0 2px 5px rgba(0,0,0,0.04);">
                  <div style="font-size:11px; color:#666; text-transform:uppercase; font-weight:700;">Cancellations</div>
                  <div style="font-size:22px; font-weight:800; color:#C62828; margin-top:4px;">${data.cancelledSessions ? data.cancelledSessions.length : 0}</div>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- BODY SECTIONS -->
      <tr>
        <td style="padding:24px;">

          <!-- 1. LEADS & TOP DEMANDED LEVELS -->
          <div style="margin-bottom:26px;">
            <h2 style="margin:0 0 10px 0; font-size:16px; color:${navy}; border-left:4px solid ${orange}; padding-left:10px; text-transform:uppercase;">
              1. Leads & Top Demanded Levels
            </h2>
            <div style="background:${cream}; border:1px solid ${borderCol}; border-radius:8px; padding:14px 16px;">
              <p style="margin:0 0 8px 0; font-size:14px;"><strong>Total Incoming Leads:</strong> <span style="color:${orange}; font-weight:bold; font-size:16px;">${escapeHtml(data.totalLeads)}</span> Leads</p>
              <p style="margin:0 0 8px 0; font-size:14px;"><strong>Most Requested Levels / Programs:</strong> <span style="color:${navy}; font-weight:600;">${escapeHtml(data.topLevels)}</span></p>
              ${data.leadsNotes ? `<p style="margin:0; font-size:13px; color:#444; direction:auto;"><strong>Notes:</strong> ${escapeHtml(data.leadsNotes)}</p>` : ''}
            </div>
          </div>

          <!-- 2. BOOKINGS & REVENUE BREAKDOWN -->
          <div style="margin-bottom:26px;">
            <h2 style="margin:0 0 10px 0; font-size:16px; color:${navy}; border-left:4px solid ${orange}; padding-left:10px; text-transform:uppercase;">
              2. Bookings & Revenue Breakdown
            </h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid ${borderCol}; font-size:13px;">
              <tr style="background:${navy}; color:#FFFFFF;">
                <th style="padding:10px; text-align:center;">Total Bookings</th>
                <th style="padding:10px; text-align:center;">Total Revenue</th>
                <th style="padding:10px; text-align:center;">Follow-up (Retention)</th>
                <th style="padding:10px; text-align:center;">New Acquisitions</th>
              </tr>
              <tr style="background:#FFFFFF; text-align:center;">
                <td style="padding:12px; border-right:1px solid ${borderCol}; font-size:16px; font-weight:bold; color:${navy};">${totalBookings}</td>
                <td style="padding:12px; border-right:1px solid ${borderCol}; font-size:16px; font-weight:bold; color:#2E7D32;">${formattedRevenue} EGP</td>
                <td style="padding:12px; border-right:1px solid ${borderCol}; font-size:15px; font-weight:bold; color:${navy};">${followUpBookings} <span style="font-size:12px; color:#666;">(${followUpPct}%)</span></td>
                <td style="padding:12px; font-size:15px; font-weight:bold; color:${orange};">${newBookings} <span style="font-size:12px; color:#666;">(${newPct}%)</span></td>
              </tr>
            </table>
          </div>

          <!-- 3. CANCELLED SESSIONS -->
          <div style="margin-bottom:26px;">
            <h2 style="margin:0 0 10px 0; font-size:16px; color:${navy}; border-left:4px solid ${orange}; padding-left:10px; text-transform:uppercase;">
              3. Cancelled Sessions Log
            </h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid ${borderCol}; font-size:13px;">
              <thead>
                <tr style="background:${navy}; color:#FFFFFF; text-align:left;">
                  <th style="padding:10px 12px;">Instructor</th>
                  <th style="padding:10px 12px;">Group / Level</th>
                  <th style="padding:10px 12px;">Date & Time</th>
                  <th style="padding:10px 12px;">Cancellation Reason</th>
                </tr>
              </thead>
              <tbody>${cancelledRows}</tbody>
            </table>
          </div>

          <!-- 4. COMPLAINTS & STUDENT ISSUES -->
          <div style="margin-bottom:26px;">
            <h2 style="margin:0 0 10px 0; font-size:16px; color:${navy}; border-left:4px solid ${orange}; padding-left:10px; text-transform:uppercase;">
              4. Complaints & Student Issues
            </h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid ${borderCol}; font-size:13px;">
              <thead>
                <tr style="background:${navy}; color:#FFFFFF; text-align:left;">
                  <th style="padding:10px 12px;">Student / Group</th>
                  <th style="padding:10px 12px;">Issue / Complaint</th>
                  <th style="padding:10px 12px; text-align:center;">Status</th>
                  <th style="padding:10px 12px;">Action / Resolution</th>
                </tr>
              </thead>
              <tbody>${complaintsRows}</tbody>
            </table>
          </div>

          <!-- 5. LOW-CAPACITY GROUPS (MARKETING ACTION NEEDED) -->
          <div style="margin-bottom:26px;">
            <h2 style="margin:0 0 10px 0; font-size:16px; color:${navy}; border-left:4px solid ${orange}; padding-left:10px; text-transform:uppercase;">
              5. Low-Capacity Groups (Marketing Push Needed)
            </h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid ${borderCol}; font-size:13px;">
              <thead>
                <tr style="background:${navy}; color:#FFFFFF; text-align:left;">
                  <th style="padding:10px 12px;">Group / Level</th>
                  <th style="padding:10px 12px;">Schedule</th>
                  <th style="padding:10px 12px; text-align:center;">Current Students</th>
                  <th style="padding:10px 12px;">Marketing Action / Notes</th>
                </tr>
              </thead>
              <tbody>${lowCapRows}</tbody>
            </table>
          </div>

          <!-- 6. UPCOMING GROUPS PLAN -->
          <div style="margin-bottom:10px;">
            <h2 style="margin:0 0 10px 0; font-size:16px; color:${navy}; border-left:4px solid ${orange}; padding-left:10px; text-transform:uppercase;">
              6. Upcoming Groups to Open (Next Phase)
            </h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; border:1px solid ${borderCol}; font-size:13px;">
              <thead>
                <tr style="background:${navy}; color:#FFFFFF; text-align:left;">
                  <th style="padding:10px 12px;">Level / Program</th>
                  <th style="padding:10px 12px;">Proposed Schedule</th>
                  <th style="padding:10px 12px;">Demand / Notes</th>
                </tr>
              </thead>
              <tbody>${upcomingRows}</tbody>
            </table>
          </div>

        </td>
      </tr>

      <!-- SIGNATURE FOOTER -->
      <tr>
        <td style="background-color:${cream}; padding:20px 24px; border-top:2px solid ${orange};">
          <p style="margin:0 0 4px 0; font-size:13px; color:#555;">Best Regards,</p>
          <p style="margin:0; font-size:16px; font-weight:800; color:${navy};">${CONFIG.SENDER_NAME}</p>
          <p style="margin:2px 0 0 0; font-size:13px; font-weight:600; color:${orange};">${CONFIG.SENDER_TITLE}</p>
          <p style="margin:2px 0 0 0; font-size:12px; color:#555;">${CONFIG.DEPARTMENT}</p>
        </td>
      </tr>

    </table>
  </body>
  </html>`;
}

// 4. دالة المعاينة قبل الإرسال (Preview)
function previewReport(data) {
  return buildEmailHtml(data);
}

// 5. دالة الإرسال وحفظ الأرشيف في Google Sheets
function submitAndSendReport(data) {
  try {
    const htmlBody = buildEmailHtml(data);
    const recipient = data.recipientEmail || CONFIG.OWNER_EMAIL;
    const subject = `Weekly Operations Report | ${data.reportWeek} - Kapitel Eins Sprachakademie`;

    const mailOptions = {
      to: recipient,
      subject: subject,
      htmlBody: htmlBody,
      name: `${CONFIG.SENDER_NAME} - Kapitel Eins Operations`
    };

    if (data.ccEmail && data.ccEmail.trim() !== '') {
      mailOptions.cc = data.ccEmail.trim();
    }

    // إرسال الإيميل
    MailApp.sendEmail(mailOptions);

    // حفظ نسخة في الشيت (Reports_Archive)
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
    if (sheet) {
      const lowCapSummary = (data.lowCapacityGroups || []).map(g => `${g.groupName} (${g.currentCount})`).join(' | ') || 'None';
      const upcomingSummary = (data.upcomingGroups || []).map(g => `${g.level} (${g.proposedSchedule})`).join(' | ') || 'None';

      sheet.appendRow([
        new Date(),
        data.reportWeek,
        data.totalLeads,
        data.topLevels,
        data.totalBookings,
        data.totalRevenue,
        data.followUpBookings,
        data.newBookings,
        data.cancelledSessions ? data.cancelledSessions.length : 0,
        data.complaints ? data.complaints.length : 0,
        lowCapSummary,
        upcomingSummary
      ]);
    }

    return { success: true, message: `تم إرسال التقرير بنجاح إلى ${recipient} وحفظ نسخة في الأرشيف!` };
  } catch (error) {
    return { success: false, message: 'حدث خطأ أثناء الإرسال: ' + error.toString() };
  }
}

// دالة حماية النصوص من أكواد HTML
function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
