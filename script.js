const $ = (s) => document.querySelector(s);
const dinhDang = (n) => n.toLocaleString("vi-VN");

function homNay() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// Dữ liệu cũ chưa có ngày/mục thì tự gán ngày hôm nay và mục "Khác"
let khoanChi = (JSON.parse(localStorage.getItem("khoanChi")) || []).map((k) => ({ ngay: homNay(), muc: "Khác", ...k }));
let danhMuc = JSON.parse(localStorage.getItem("danhMuc")) || ["Ăn uống", "Đi chơi", "Học tập", "Khác"];

function luu() {
  localStorage.setItem("khoanChi", JSON.stringify(khoanChi));
  localStorage.setItem("danhMuc", JSON.stringify(danhMuc));
  hienThi();
}

function hienMuc() {
  $("#muc").innerHTML = "";
  danhMuc.forEach((m) => {
    const o = document.createElement("option");
    o.textContent = m;
    $("#muc").appendChild(o);
  });
}
function hienThi() {
  const thang = $("#thang").value;
  const dsThang = khoanChi
    .map((k, i) => ({ ...k, i }))
    .filter((k) => k.ngay.startsWith(thang))
    .sort((a, b) => b.ngay.localeCompare(a.ngay));

  $("#danhsach").innerHTML = "";
  let tong = 0;
  const theoMuc = {};
  const theoNgay = {};

  dsThang.forEach((k) => {
    (theoNgay[k.ngay] = theoNgay[k.ngay] || []).push(k);
    tong += k.tien;
    theoMuc[k.muc] = (theoMuc[k.muc] || 0) + k.tien;
  });

  Object.entries(theoNgay).forEach(([ngay, ds]) => {
    const khung = document.createElement("div");
    khung.className = "ngay";

    const tongNgayNay = ds.reduce((s, k) => s + k.tien, 0);
    const dau = document.createElement("div");
    dau.className = "dau-ngay";
    dau.innerHTML = "<span>📅 " + ngay.slice(8, 10) + "/" + ngay.slice(5, 7) + "</span><span>" + dinhDang(tongNgayNay) + " đ</span>";
    khung.appendChild(dau);

    const ul = document.createElement("ul");
    ds.forEach((k) => {
      const li = document.createElement("li");
      const chu = document.createElement("span");
      chu.textContent = k.ten + " (" + k.muc + "): " + dinhDang(k.tien) + " đ";
      const nut = document.createElement("button");
      nut.textContent = "Xóa";
      nut.onclick = () => { khoanChi.splice(k.i, 1); luu(); };
      li.append(chu, nut);
      ul.appendChild(li);
    });
    khung.appendChild(ul);
    $("#danhsach").appendChild(khung);
  });

  $("#tong").textContent = dinhDang(tong);

  $("#theomuc").innerHTML = "";
  Object.entries(theoMuc).forEach(([m, t]) => {
    const li = document.createElement("li");
    li.textContent = m + ": " + dinhDang(t) + " đ";
    $("#theomuc").appendChild(li);
  });

  const ngayChon = $("#ngay").value;
  const tongNgay = khoanChi.filter((k) => k.ngay === ngayChon).reduce((s, k) => s + k.tien, 0);
  $("#tongngay").textContent = dinhDang(tongNgay);
}

 $("#them").onclick = () => {
  const ten = $("#ten").value.trim();
  const tien = Number($("#tien").value);
  const ngay = $("#ngay").value;
  const muc = $("#muc").value;
  if (!ten || tien <= 0 || !ngay) return;
  khoanChi.push({ ngay, muc, ten, tien });
  $("#ten").value = "";
  $("#tien").value = "";
  luu();
};

$("#themmuc").onclick = () => {
  const mucMoi = (prompt("Tên mục mới?") || "").trim();
  if (!mucMoi) return;
  if (!danhMuc.includes(mucMoi)) danhMuc.push(mucMoi);
  luu();
  hienMuc();
  $("#muc").value = mucMoi;
};

$("#thang").onchange = hienThi;

$("#ngay").value = homNay();
$("#thang").value = homNay().slice(0, 7);
hienMuc();
hienThi();
