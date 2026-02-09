// ========================================================================
// إعدادات EmailJS
// ========================================================================
const EMAILJS_CONFIG = {
    SERVICE_ID: 'service_e72tgie',     // Service ID من EmailJS
    TEMPLATE_APPOINTMENT: 'Appointment Booking - New Request',  // اسم تيمبلت الحجز
    TEMPLATE_CONTACT: 'Contact Us - New Message ',    // اسم تيمبلت التواصل
    USER_ID: '58sjcQvydFXRgCRhK',        // Public Key من EmailJS
    RECEIVER_EMAIL: 'ahmed.samir.meeg@gmail.com' // إيميل استقبال الرسائل
};

// تهيئة EmailJS
(function() {
    if (EMAILJS_CONFIG.USER_ID && EMAILJS_CONFIG.USER_ID !== '58sjcQvydFXRgCRhK') {
        emailjs.init(EMAILJS_CONFIG.USER_ID);
        console.log('EmailJS initialized successfully');
    } else {
        console.warn('Please set your EmailJS Public Key in EMAILJS_CONFIG');
    }
})();

// ========================================================================
// دالة إرسال نموذج الحجز (Appointment)
// ========================================================================
function sendAppointmentEmail(formData) {
    return new Promise((resolve, reject) => {
        // التحقق من وجود إعدادات EmailJS
        if (!EMAILJS_CONFIG.USER_ID || EMAILJS_CONFIG.USER_ID === '58sjcQvydFXRgCRhK') {
            reject(new Error('EmailJS Public Key not configured. Please update EMAILJS_CONFIG in script.js'));
            return;
        }

        const templateParams = {
            patient_name: formData.patient_name,
            patient_phone: formData.patient_phone,
            appointment_date: formData.appointment_date,
            doctor_name: formData.doctor_name,
            to_email: EMAILJS_CONFIG.RECEIVER_EMAIL, // الإيميل الذي تريد استقبال الرسائل عليه
            reply_to: 'ahmed.samir.meeg@gmail.com', // إيميل المستخدم للرد عليه
            from_name: 'مستشفى كابيتل - نظام الحجوزات',
            website: 'مستشفى كابيتل'
        };

        console.log('Sending appointment email with data:', templateParams);

        emailjs.send(
            EMAILJS_CONFIG.SERVICE_ID,
            EMAILJS_CONFIG.TEMPLATE_APPOINTMENT,
            templateParams
        )
        .then((response) => {
            console.log('✅ تم إرسال بريد الحجز بنجاح!', response.status, response.text);
            resolve(response);
        })
        .catch((error) => {
            console.error('❌ فشل إرسال بريد الحجز:', error);
            reject(error);
        });
    });
}

// ========================================================================
// دالة إرسال نموذج التواصل (Contact)
// ========================================================================
function sendContactEmail(formData) {
    return new Promise((resolve, reject) => {
        // التحقق من وجود إعدادات EmailJS
        if (!EMAILJS_CONFIG.USER_ID || EMAILJS_CONFIG.USER_ID === '58sjcQvydFXRgCRhK') {
            reject(new Error('EmailJS Public Key not configured. Please update EMAILJS_CONFIG in script.js'));
            return;
        }

        const templateParams = {
            contactName: formData.contactName,
            contactEmail: formData.contactEmail,
            contactSubject: formData.contactSubject,
            contactMessage: formData.contactMessage,
            to_email: EMAILJS_CONFIG.RECEIVER_EMAIL, // الإيميل الذي تريد استقبال الرسائل عليه
            reply_to: formData.contactEmail, // إيميل المستخدم للرد عليه
            from_name: 'مستشفى كابيتل - نموذج التواصل',
            website: 'مستشفى كابيتل'
        };

        console.log('Sending contact email with data:', templateParams);

        emailjs.send(
            EMAILJS_CONFIG.SERVICE_ID,
            EMAILJS_CONFIG.TEMPLATE_CONTACT,
            templateParams
        )
        .then((response) => {
            console.log('✅ تم إرسال رسالة التواصل بنجاح!', response.status, response.text);
            resolve(response);
        })
        .catch((error) => {
            console.error('❌ فشل إرسال رسالة التواصل:', error);
            reject(error);
        });
    });
}

// ========================================================================
// دالة معالجة النماذج مع EmailJS
// ========================================================================
function handleFormSubmit(form, isBooking = false) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    
    submitBtn.textContent = 'جاري الإرسال...';
    submitBtn.disabled = true;

    // جمع بيانات النموذج
    const formData = {};
    const formElements = form.elements;
    
    for (let element of formElements) {
        if (element.name && element.type !== 'submit') {
            formData[element.name] = element.value;
        }
    }

    // التحقق من البيانات
    if (!formData || Object.keys(formData).length === 0) {
        showNotification('خطأ في بيانات النموذج', 'error');
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
        return;
    }

    // إرسال عبر EmailJS
    const sendFunction = isBooking ? sendAppointmentEmail : sendContactEmail;
    
    sendFunction(formData)
        .then(() => {
            if (isBooking) {
                showNotification('تم حجز الموعد بنجاح! سنتواصل معك قريباً.', 'success');
                const modal = document.getElementById("bookingModal");
                if (modal) {
                    modal.style.display = "none";
                }
            } else {
                showNotification('تم إرسال الرسالة بنجاح! سنتواصل معك قريباً.', 'success');
            }
            
            form.reset();
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
        })
        .catch((error) => {
            console.error('Error sending email:', error);
            
            // إذا كان الخطأ بسبب عدم إعداد EmailJS، استخدم المحاكاة
            if (error.message && error.message.includes('not configured')) {
                console.log('Using fallback simulation mode');
                
                // محاكاة الإرسال
                setTimeout(() => {
                    if (isBooking) {
                        showNotification('تم حجز الموعد بنجاح! (وضع المحاكاة)', 'success');
                        const modal = document.getElementById("bookingModal");
                        if (modal) {
                            modal.style.display = "none";
                        }
                    } else {
                        showNotification('تم إرسال الرسالة بنجاح! (وضع المحاكاة)', 'success');
                    }
                    
                    form.reset();
                    submitBtn.textContent = originalBtnText;
                    submitBtn.disabled = false;
                }, 1500);
            } else {
                showNotification('حدث خطأ أثناء الإرسال. يرجى المحاولة مرة أخرى.', 'error');
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
}

// ========================================================================
// دوال المصادقة وإدارة الحالة
// ========================================================================

// 1. دالة التحقق من حالة تسجيل الدخول
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentPage = window.location.pathname.split('/').pop();
    
    // صفحات المصادقة (تسجيل الدخول/إنشاء حساب)
    const authPages = ['login.html', ''];
    
    // إذا كان المستخدم مسجلاً دخوله وهو في صفحة تسجيل الدخول، انقله للصفحة الرئيسية
    if (isLoggedIn === 'true' && authPages.includes(currentPage)) {
        window.location.href = 'index.html';
        return;
    }
}

// دالة التحقق من تسجيل الدخول قبل تنفيذ الإجراءات المحمية
function requireLogin(actionCallback) {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') {
        const confirmLogin = confirm('يجب تسجيل الدخول للمتابعة. هل تريد الانتقال إلى صفحة تسجيل الدخول؟');
        if (confirmLogin) {
            window.location.href = 'login.html';
        }
        return false;
    }
    return actionCallback ? actionCallback() : true;
}

// إدارة عرض أزرار تسجيل الدخول/تسجيل الخروج بناءً على حالة المستخدم
function updateAuthUI() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const loginIcons = document.querySelectorAll('.login-icon');
    const logoutLis = document.querySelectorAll('#logout-li');
    const loginLinks = document.querySelectorAll('a[href="login.html"]');

    if (isLoggedIn === 'true') {
        // إخفاء أيقونات تسجيل الدخول وإظهار أزرار تسجيل الخروج
        loginIcons.forEach(icon => {
            if (icon) icon.style.display = 'none';
        });
        loginLinks.forEach(link => {
            if (link.parentElement) link.parentElement.style.display = 'none';
        });
        logoutLis.forEach(logoutLi => {
            if (logoutLi) logoutLi.style.display = 'block';
        });
    } else {
        // إظهار أيقونات تسجيل الدخول وإخفاء أزرار تسجيل الخروج
        loginIcons.forEach(icon => {
            if (icon) icon.style.display = 'block';
        });
        loginLinks.forEach(link => {
            if (link.parentElement) link.parentElement.style.display = 'block';
        });
        logoutLis.forEach(logoutLi => {
            if (logoutLi) logoutLi.style.display = 'none';
        });
    }
}

// ========================================================================
// دوال لإظهار/إخفاء كلمة المرور
// ========================================================================

function initPasswordToggles() {
    // دالة لتبديل حالة إظهار/إخفاء كلمة المرور
    function togglePasswordVisibility(inputId, toggleIcon) {
        const passwordInput = document.getElementById(inputId);
        if (!passwordInput) return;
        
        const isPasswordVisible = passwordInput.type === 'text';
        
        if (isPasswordVisible) {
            passwordInput.type = 'password';
            toggleIcon.classList.remove('fa-eye-slash');
            toggleIcon.classList.add('fa-eye');
        } else {
            passwordInput.type = 'text';
            toggleIcon.classList.remove('fa-eye');
            toggleIcon.classList.add('fa-eye-slash');
        }
    }

    // تهيئة أزرار إظهار/إخفاء كلمة المرور
    const loginPasswordToggle = document.getElementById('loginPasswordToggle');
    const signupPasswordToggle = document.getElementById('signupPasswordToggle');
    const signupConfirmPasswordToggle = document.getElementById('signupConfirmPasswordToggle');

    if (loginPasswordToggle) {
        loginPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('loginPassword', this);
        });
    }

    if (signupPasswordToggle) {
        signupPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('signupPassword', this);
        });
    }

    if (signupConfirmPasswordToggle) {
        signupConfirmPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('signupConfirmPassword', this);
        });
    }
}

// ========================================================================
// الكود الرئيسي الذي يتم تنفيذه بعد تحميل محتوى الصفحة
// ========================================================================

document.addEventListener('DOMContentLoaded', function () {
    // استدعاء دالة التحقق من تسجيل الدخول أولاً
    checkLoginStatus();

    // تحديث واجهة المستخدم للمصادقة
    updateAuthUI();

    // 1. التعامل مع قائمة الهمبرغر (Hamburger Menu)
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }

    // 2. تبديل بين نماذج تسجيل الدخول وإنشاء الحساب
    const showSignup = document.getElementById('showSignup');
    const showLogin = document.getElementById('showLogin');
    const loginFormContainer = document.getElementById('loginForm');
    const signupFormContainer = document.getElementById('signupForm');

    if (showSignup && showLogin && loginFormContainer && signupFormContainer) {
        showSignup.onclick = () => {
            loginFormContainer.style.display = 'none';
            signupFormContainer.style.display = 'block';
        };
        showLogin.onclick = () => {
            signupFormContainer.style.display = 'none';
            loginFormContainer.style.display = 'block';
        };
    }

    // 3. التعامل مع نموذج تسجيل الدخول
    const loginFormElement = document.getElementById('loginFormElement');
    if (loginFormElement) {
        loginFormElement.addEventListener('submit', function (e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const passwordError = document.getElementById('loginPasswordError');

            if (password.length < 8) {
                passwordError.textContent = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
                return;
            }
            
            passwordError.textContent = '';
            // محاكاة تسجيل دخول ناجح
            localStorage.setItem('user', JSON.stringify({ email }));
            localStorage.setItem('isLoggedIn', 'true');
            
            // تحديث واجهة المستخدم وتوجيه للصفحة الرئيسية
            updateAuthUI();
            showNotification('تم تسجيل الدخول بنجاح!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }

    // 4. التعامل مع نموذج إنشاء حساب
    const signupFormElement = document.getElementById('signupFormElement');
    if (signupFormElement) {
        signupFormElement.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;

            // إعادة تعيين رسائل الخطأ
            document.getElementById('signupNameError').textContent = '';
            document.getElementById('signupPasswordError').textContent = '';
            document.getElementById('signupConfirmPasswordError').textContent = '';

            let isValid = true;

            if (name.trim() === '') {
                document.getElementById('signupNameError').textContent = 'الاسم مطلوب.';
                isValid = false;
            }
            if (password.length < 8) {
                document.getElementById('signupPasswordError').textContent = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
                isValid = false;
            }
            if (password !== confirmPassword) {
                document.getElementById('signupConfirmPasswordError').textContent = 'كلمات المرور غير متطابقة.';
                isValid = false;
            }

            if (isValid) {
                // حفظ بيانات المستخدم
                const userData = {
                    name: name,
                    email: email,
                    createdAt: new Date().toISOString()
                };
                
                localStorage.setItem('user', JSON.stringify(userData));
                localStorage.setItem('isLoggedIn', 'true');
                
                showNotification('تم إنشاء الحساب وتسجيل الدخول بنجاح!', 'success');
                updateAuthUI();
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }
        });
    }

    // 5. التعامل مع زر تسجيل الخروج
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            const confirmLogout = confirm('هل أنت متأكد أنك تريد تسجيل الخروج؟');
            if (confirmLogout) {
                localStorage.removeItem('isLoggedIn');
                localStorage.removeItem('user');
                
                // تحديث واجهة المستخدم وتوجيه لصفحة تسجيل الدخول
                updateAuthUI();
                showNotification('تم تسجيل الخروج بنجاح', 'info');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1000);
            }
        });
    }

    // 6. تفعيل الرابط النشط في شريط التنقل
    const allNavLinks = document.querySelectorAll('.nav-links a');
    const currentPath = window.location.pathname.split('/').pop();
    allNavLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    // 7. منطق نافذة حجز المواعيد المنبثقة (Modal)
    const modal = document.getElementById("bookingModal");
    const bookingBtns = document.querySelectorAll(".book-doctor-btn");
    const closeModalBtn = document.querySelector(".close-modal-btn");
    const doctorNameInput = document.getElementById("doctorNameInput");

    if (modal) {
        // فتح النافذة عند الضغط على أي زر حجز
        bookingBtns.forEach(btn => {
            btn.onclick = function() {
                const doctorName = this.getAttribute("data-doctor-name");
                if (doctorNameInput) {
                    doctorNameInput.value = doctorName;
                }
                
                // التحقق من تسجيل الدخول
                if (!requireLogin()) {
                    return;
                }
                
                modal.style.display = "block";
            }
        });

        // إغلاق النافذة عند الضغط على (x)
        if(closeModalBtn) {
            closeModalBtn.onclick = () => {
                modal.style.display = "none";
            }
        }
        
        // إغلاق النافذة عند الضغط خارجها
        window.onclick = (event) => {
            if (event.target == modal) {
                modal.style.display = "none";
            }
        }
    }

    // 8. ربط نموذج الحجز مع EmailJS
    const bookingForm = document.getElementById("bookingForm");
    if (bookingForm) {
        bookingForm.addEventListener("submit", function(event) {
            event.preventDefault();
            
            // التحقق من تسجيل الدخول
            if (!requireLogin()) {
                return;
            }
            
            // معالجة نموذج الحجز مع EmailJS
            handleFormSubmit(this, true);
        });
    }

    // 9. ربط نموذج "اتصل بنا" مع EmailJS
    const mainContactForm = document.getElementById("mainContactForm");
    if (mainContactForm) {
        mainContactForm.addEventListener("submit", function(event) {
            event.preventDefault();
            
            // التحقق من تسجيل الدخول
            if (!requireLogin()) {
                return;
            }
            
            // معالجة نموذج الاتصال مع EmailJS
            handleFormSubmit(this, false);
        });
    }

    // 10. تهيئة أزرار إظهار/إخفاء كلمة المرور
    initPasswordToggles();

    // 11. تحديث واجهة المستخدم عند أي تغيير في حالة المصادقة
    window.addEventListener('storage', function(e) {
        if (e.key === 'isLoggedIn') {
            updateAuthUI();
        }
    });

    // تحديث واجهة المستخدم أيضاً عند العودة للصفحة
    window.addEventListener('pageshow', function() {
        updateAuthUI();
    });

    // إغلاق قائمة الهاتف المحمول عند النقر على رابط
    const mobileNavLinks = document.querySelectorAll('.nav-links a');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (hamburger && navLinks) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            }
        });
    });
});

// ========================================================================
// دوال مساعدة إضافية
// ========================================================================

// دالة لعرض رسائل التنبيه
function showNotification(message, type = 'info') {
    // إنشاء عنصر الإشعار إذا لم يكن موجوداً
    let notification = document.querySelector('.notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#3498db'};
        color: white;
        border-radius: 8px;
        z-index: 10000;
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
        animation: slideIn 0.3s ease;
        font-family: 'Tajawal', sans-serif;
        font-weight: 500;
        max-width: 400px;
        word-wrap: break-word;
        text-align: center;
    `;

    // إضافة أنيميشن إذا لم تكن موجودة
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    // إخفاء الإشعار بعد 4 ثوانٍ
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// ========================================================================
// دوال مساعدة للتحقق من EmailJS
// ========================================================================

function checkEmailJSConfig() {
    const errors = [];
    
    if (!EMAILJS_CONFIG.SERVICE_ID || EMAILJS_CONFIG.SERVICE_ID === 'service_e72tgie') {
        errors.push('Service ID غير مضبوط');
    }
    
    if (!EMAILJS_CONFIG.USER_ID || EMAILJS_CONFIG.USER_ID === 'ahmed.samir.meeg@gmail.com') {
        errors.push('Public Key غير مضبوط');
    }
    
    if (!EMAILJS_CONFIG.RECEIVER_EMAIL || EMAILJS_CONFIG.RECEIVER_EMAIL === 'ahmed.samir.meeg@gmail.com') {
        errors.push('إيميل الاستقبال غير مضبوط');
    }
    
    if (errors.length > 0) {
        console.warn('⚠️ تحذير: إعدادات EmailJS غير مكتملة:', errors);
        console.log('📝 قم بتعديل EMAILJS_CONFIG في بداية ملف script.js');
        return false;
    }
    
    console.log('✅ إعدادات EmailJS مضبوطة بشكل صحيح');
    return true;
}

// التحقق من الإعدادات عند تحميل الصفحة
window.addEventListener('load', function() {
    checkEmailJSConfig();
});