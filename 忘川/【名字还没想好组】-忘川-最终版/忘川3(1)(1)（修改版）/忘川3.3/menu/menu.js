

// 退出按钮功能
document
  .querySelector(".nav-item:last-child a")
  .addEventListener("click", function (e) {
    e.preventDefault();
    if (confirm("确定要退出登录吗？")) {
      localStorage.removeItem("isLoggedIn"); // 退出登录状态
      window.location.href = "../login/login.html";
    }
  });
