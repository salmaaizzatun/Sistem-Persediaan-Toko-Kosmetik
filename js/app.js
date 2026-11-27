const dbClient = window.supabaseClient;


// =====================================================
// GLOBAL VARIABLES
// =====================================================

let products = [];
let suppliers = [];
let chartTrenStok;
let chartKategori;
let chartLabaRugi;
let reportRequestId = 0;


// =====================================================
// DOM READY
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    initHeroProductAnimation();
    initThemeToggle();

    if (!dbClient) {

        showToast(
            "Koneksi Supabase tidak termuat. Periksa koneksi internet."
        );

        return;

    }

    initNavigation();

    initTabRetur();

    initDate();

    initProductEvents();

    initSupplierEvents();

    initTransactionEvents();

    initReturEvents();

    initReportEvents();

    initSearch();

    loadDashboard();

    loadProducts();

    loadSuppliers();
    loadTransactions();
    loadRiwayatReturSupplier();

    loadReport();

});

function initTabRetur() {
    const tabPelanggan = document.getElementById("tab-pelanggan");
    const tabSupplier = document.getElementById("tab-supplier");
    const panelPelanggan = document.getElementById("panel-retur-pelanggan");
    const panelSupplier = document.getElementById("panel-retur-supplier");

    if (!tabPelanggan || !tabSupplier || !panelPelanggan || !panelSupplier) return;

    tabPelanggan.addEventListener("click", () => {
        panelPelanggan.classList.remove("hidden");
        panelSupplier.classList.add("hidden");
        tabPelanggan.classList.add("active");
        tabSupplier.classList.remove("active");
        tabPelanggan.setAttribute("aria-selected", "true");
        tabSupplier.setAttribute("aria-selected", "false");
    });

    tabSupplier.addEventListener("click", () => {
        panelSupplier.classList.remove("hidden");
        panelPelanggan.classList.add("hidden");
        tabSupplier.classList.add("active");
        tabPelanggan.classList.remove("active");
        tabSupplier.setAttribute("aria-selected", "true");
        tabPelanggan.setAttribute("aria-selected", "false");
    });
}


function initThemeToggle() {

    let savedTheme = "light";

    try {
        savedTheme = localStorage.getItem("glowstock_theme") || "light";
    } catch (error) {
        console.warn("Preferensi tema tidak dapat dibaca:", error);
    }

    document.body.classList.toggle("dark-mode", savedTheme === "dark");
    updateThemeToggleIcon();

    document.getElementById("theme-toggle")?.addEventListener(
        "click",
        toggleDarkMode
    );

}


function toggleDarkMode() {

    const isDark = document.body.classList.toggle("dark-mode");

    try {
        localStorage.setItem("glowstock_theme", isDark ? "dark" : "light");
    } catch (error) {
        console.warn("Preferensi tema tidak dapat disimpan:", error);
    }

    updateThemeToggleIcon();
    updateChartTheme();

}


function updateThemeToggleIcon() {

    const button = document.getElementById("theme-toggle");
    if (!button) return;

    const isDark = document.body.classList.contains("dark-mode");
    button.textContent = isDark ? "☀️" : "🌙";
    button.setAttribute("aria-label", "Ganti Tema");
    button.title = "Ganti Tema";

}


function updateChartTheme() {

    const isDark = document.body.classList.contains("dark-mode");
    const textColor = isDark ? "#e8f0e9" : "#77747a";
    const gridColor = isDark ? "#3a3f3a" : "rgba(48, 63, 54, 0.12)";

    [chartTrenStok, chartKategori, chartLabaRugi].forEach(chart => {
        if (!chart) return;

        chart.options.color = textColor;
        if (chart.options.plugins?.legend?.labels) {
            chart.options.plugins.legend.labels.color = textColor;
        }

        Object.values(chart.options.scales || {}).forEach(scale => {
            scale.ticks.color = textColor;
            scale.grid.color = gridColor;
            scale.border.color = gridColor;
        });

        chart.update("none");
    });

}


function initHeroProductAnimation() {

    const decoration = document.querySelector(".hero-decoration");
    const icon = document.getElementById("hero-product-icon");
    const productIcons = ["💄", "🧴", "✨", "💅"];

    if (!decoration || !icon || productIcons.length === 0) return;

    let currentIndex = 0;

    window.setInterval(() => {
        icon.classList.remove("is-changing");
        currentIndex = (currentIndex + 1) % productIcons.length;

        window.requestAnimationFrame(() => {
            icon.textContent = productIcons[currentIndex];
            icon.classList.add("is-changing");
        });
    }, 2200);

}


// =====================================================
// NAVIGATION
// =====================================================

function initNavigation() {

    const navItems =
        document.querySelectorAll(".nav-item");


    navItems.forEach(item => {

        item.addEventListener("click", () => {

            const page =
                item.dataset.page;


            navItems.forEach(nav => {

                nav.classList.remove("active");

            });


            item.classList.add("active");


            document
                .querySelectorAll(".page")
                .forEach(section => {

                    section.classList.remove(
                        "active-page"
                    );

                });


            const target =
                document.getElementById(
                    `${page}-page`
                );


            if (target) {

                target.classList.add(
                    "active-page"
                );

            }


            const titles = {

                dashboard: "Dashboard",

                produk: "Data Produk",

                supplier: "Data Supplier",

                transaksi: "Transaksi Persediaan",

                retur: "Kasir Retur",

                laporan: "Laporan Persediaan"

            };


            document.getElementById(
                "page-title"
            ).textContent =
                titles[page];


            if (page === "dashboard") {

                loadDashboard();

            }

            if (page === "produk") {

                loadProducts();

            }

            if (page === "supplier") {

                loadSuppliers();

            }

            if (page === "transaksi") {

                loadTransactions();

            }

            if (page === "retur") {

                loadReturForm();

            }

            if (page === "laporan") {

                loadReport();

            }

        });

    });

}


// =====================================================
// DATE
// =====================================================

function initDate() {

    const date =
        new Date();

    document.getElementById(
        "current-date"
    ).textContent =
        date.toLocaleDateString(
            "id-ID",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

}


// =====================================================
// FORMAT RUPIAH
// =====================================================

function rupiah(value) {

    return new Intl.NumberFormat(
        "id-ID",
        {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }
    ).format(value || 0);

}


// =====================================================
// TOAST
// =====================================================

function showToast(message) {

    const toast =
        document.getElementById("toast");

    document.getElementById(
        "toast-message"
    ).textContent = message;


    toast.classList.add("show");


    setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// =====================================================
// MODAL
// =====================================================

function openModal(id) {

    document
        .getElementById(id)
        .classList.add("show");

}


function closeModal(id) {

    document
        .getElementById(id)
        .classList.remove("show");

}


document
    .querySelectorAll(".close-modal")
    .forEach(button => {

        button.addEventListener("click", () => {

            closeModal(
                button.dataset.modal
            );

        });

    });


// =====================================================
// PRODUCT
// =====================================================

function initProductEvents() {

    document
        .getElementById("btn-tambah-produk")
        .addEventListener("click", () => {

            resetProductForm();

            openModal("produk-modal");

        });


    document
        .getElementById("produk-form")
        .addEventListener(
            "submit",
            saveProduct
        );

}


async function loadProducts() {

    const {
        data,
        error
    } = await dbClient

        .from("produk")

        .select("*")

        .order(
            "produk_id",
            {
                ascending: false
            }
        );


    if (error) {

        console.error(error);

        showToast(
            "Gagal mengambil data produk"
        );

        return;

    }


    products = data || [];

    renderProducts();

}


function renderProducts() {

    const tbody =
        document.getElementById(
            "produk-table"
        );


    const search =
        (
            document.getElementById(
                "search-produk"
            ).value || ""
        ).toLowerCase();


    const kategori =
        document.getElementById(
            "filter-kategori"
        ).value;


    const filtered =
        products.filter(product => {

            const matchSearch =
                product.nama_produk
                    .toLowerCase()
                    .includes(search)
                ||
                product.kode_produk
                    .toLowerCase()
                    .includes(search);


            const matchKategori =
                kategori === ""
                ||
                product.kategori === kategori;


            return (
                matchSearch &&
                matchKategori
            );

        });


    if (filtered.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="9">
                    <div class="empty-state">
                        Data produk tidak ditemukan.
                    </div>
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        filtered.map(
            (product, index) => {

                const low =
                    product.stok
                    <= product.stok_minimum;

                const expiryDate = product.tanggal_kadaluarsa
                    ? new Date(`${product.tanggal_kadaluarsa}T00:00:00Z`)
                    : null;
                const today = new Date();
                const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
                const daysUntilExpiry = expiryDate && !Number.isNaN(expiryDate.getTime())
                    ? Math.floor((expiryDate.getTime() - todayUtc) / 86400000)
                    : null;
                const expiryBadge = daysUntilExpiry !== null && daysUntilExpiry < 30
                    ? `<span class="stock-danger">Mendekati Kadaluarsa</span>`
                    : "";


                return `
                    <tr>

                        <td>
                            ${index + 1}
                        </td>

                        <td>
                            <strong>
                                ${escapeHTML(
                                    product.kode_produk
                                )}
                            </strong>
                        </td>

                        <td>
                            <strong>
                                ${escapeHTML(
                                    product.nama_produk
                                )}
                            </strong>
                        </td>

                        <td>
                            ${escapeHTML(
                                product.kategori
                            )}
                        </td>

                        <td>
                            ${rupiah(
                                product.harga_beli
                            )}
                        </td>

                        <td>
                            ${rupiah(
                                product.harga_jual
                            )}
                        </td>

                        <td>
                            ${product.stok}
                            ${product.satuan}
                        </td>

                        <td>

                            ${expiryBadge}
                            ${
                                low
                                ?
                                `<span class="stock-low">
                                    Stok Menipis
                                </span>`
                                :
                                `<span class="stock-good">
                                    Aman
                                </span>`
                            }

                        </td>

                        <td>

                            <div class="action-group">

                                <button
                                    class="action-btn edit-btn"
                                    onclick="editProduct(${product.produk_id})"
                                >
                                    Edit
                                </button>

                                <button
                                    class="action-btn delete-btn"
                                    onclick="deleteProduct(${product.produk_id})"
                                >
                                    Hapus
                                </button>

                            </div>

                        </td>

                    </tr>
                `;

            }
        ).join("");

}


async function saveProduct(event) {

    event.preventDefault();


    const id =
        document.getElementById(
            "produk-id"
        ).value;


    const data = {

        kode_produk:
            document.getElementById(
                "kode-produk"
            ).value.trim(),

        nama_produk:
            document.getElementById(
                "nama-produk"
            ).value.trim(),

        kategori:
            document.getElementById(
                "kategori-produk"
            ).value,

        harga_beli:
            Number(
                document.getElementById(
                    "harga-beli"
                ).value
            ),

        harga_jual:
            Number(
                document.getElementById(
                    "harga-jual"
                ).value
            ),

        stok:
            Number(
                document.getElementById(
                    "stok-produk"
                ).value
            ),

        stok_minimum:
            Number(
                document.getElementById(
                    "stok-minimum"
                ).value
            ),

        satuan:
            document.getElementById(
                "satuan-produk"
            ).value,

        tanggal_kadaluarsa:
            document.getElementById(
                "tanggal-kadaluarsa"
            ).value || null

    };


    let result;


    if (id) {

        result =
            await dbClient

                .from("produk")

                .update(data)

                .eq(
                    "produk_id",
                    id
                );

    } else {

        result =
            await dbClient

                .from("produk")

                .insert(data);

    }


    if (result.error) {

        console.error(result.error);

        showToast(
            result.error.message
        );

        return;

    }


    closeModal("produk-modal");

    resetProductForm();

    await loadProducts();

    await loadDashboard();

    await loadReport();


    showToast(
        id
        ?
        "Produk berhasil diperbarui"
        :
        "Produk berhasil ditambahkan"
    );

}


function resetProductForm() {

    document
        .getElementById(
            "produk-form"
        )
        .reset();


    document.getElementById(
        "produk-id"
    ).value = "";


    document.getElementById(
        "produk-modal-title"
    ).textContent =
        "Tambah Produk";

}


window.editProduct =
    async function(id) {

        const product =
            products.find(
                p =>
                    p.produk_id == id
            );


        if (!product) return;


        document.getElementById(
            "produk-id"
        ).value =
            product.produk_id;


        document.getElementById(
            "kode-produk"
        ).value =
            product.kode_produk;


        document.getElementById(
            "nama-produk"
        ).value =
            product.nama_produk;


        document.getElementById(
            "kategori-produk"
        ).value =
            product.kategori;


        document.getElementById(
            "harga-beli"
        ).value =
            product.harga_beli;


        document.getElementById(
            "harga-jual"
        ).value =
            product.harga_jual;


        document.getElementById(
            "stok-produk"
        ).value =
            product.stok;


        document.getElementById(
            "stok-minimum"
        ).value =
            product.stok_minimum;


        document.getElementById(
            "satuan-produk"
        ).value =
            product.satuan;

        document.getElementById(
            "tanggal-kadaluarsa"
        ).value =
            product.tanggal_kadaluarsa || "";


        document.getElementById(
            "produk-modal-title"
        ).textContent =
            "Edit Produk";


        openModal("produk-modal");

    };


window.deleteProduct =
    async function(id) {

        const yakin =
            confirm(
                "Apakah produk ini ingin dihapus?"
            );


        if (!yakin) return;


        const {
            error
        } = await dbClient

            .from("produk")

            .delete()

            .eq(
                "produk_id",
                id
            );


        if (error) {

            showToast(
                "Produk tidak dapat dihapus. Mungkin sudah digunakan dalam transaksi."
            );

            console.error(error);

            return;

        }


        await loadProducts();

        await loadDashboard();

        await loadReport();


        showToast(
            "Produk berhasil dihapus"
        );

    };


// =====================================================
// SEARCH PRODUK
// =====================================================

function initSearch() {

    document
        .getElementById(
            "search-produk"
        )
        .addEventListener(
            "input",
            renderProducts
        );


    document
        .getElementById(
            "filter-kategori"
        )
        .addEventListener(
            "change",
            renderProducts
        );

}


// =====================================================
// SUPPLIER
// =====================================================

function initSupplierEvents() {

    document
        .getElementById(
            "btn-tambah-supplier"
        )
        .addEventListener(
            "click",
            () => {

                resetSupplierForm();

                openModal(
                    "supplier-modal"
                );

            }
        );


    document
        .getElementById(
            "supplier-form"
        )
        .addEventListener(
            "submit",
            saveSupplier
        );

}


async function loadSuppliers() {

    const {
        data,
        error
    } = await dbClient

        .from("supplier")

        .select("*")

        .order(
            "supplier_id",
            {
                ascending: false
            }
        );


    if (error) {

        console.error(error);

        showToast(
            "Gagal mengambil supplier"
        );

        return;

    }


    suppliers = data || [];

    renderSuppliers();

    renderSupplierOptions();

}


function renderSuppliers() {

    const tbody =
        document.getElementById(
            "supplier-table"
        );


    if (suppliers.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="5">
                    <div class="empty-state">
                        Belum ada supplier.
                    </div>
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        suppliers.map(
            (supplier, index) => {

                return `
                    <tr>

                        <td>
                            ${index + 1}
                        </td>

                        <td>
                            <strong>
                                ${escapeHTML(
                                    supplier.nama_supplier
                                )}
                            </strong>
                        </td>

                        <td>
                            ${escapeHTML(
                                supplier.no_telepon
                                || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                supplier.alamat
                                || "-"
                            )}
                        </td>

                        <td>

                            <div class="action-group">

                                <button
                                    class="action-btn edit-btn"
                                    onclick="editSupplier(${supplier.supplier_id})"
                                >
                                    Edit
                                </button>

                                <button
                                    class="action-btn delete-btn"
                                    onclick="deleteSupplier(${supplier.supplier_id})"
                                >
                                    Hapus
                                </button>

                            </div>

                        </td>

                    </tr>
                `;

            }
        ).join("");

}


function renderSupplierOptions() {

    const select =
        document.getElementById(
            "supplier-transaksi"
        );


    select.innerHTML = `

        <option value="">
            Tidak ada supplier
        </option>

        ${
            suppliers.map(
                supplier => `
                    <option
                        value="${supplier.supplier_id}"
                    >
                        ${escapeHTML(
                            supplier.nama_supplier
                        )}
                    </option>
                `
            ).join("")
        }

    `;

}

async function saveSupplier(event) {

    event.preventDefault();


    const id =
        document.getElementById(
            "supplier-id"
        ).value;


    const data = {

        nama_supplier:
            document.getElementById(
                "nama-supplier"
            ).value.trim(),

        no_telepon:
            document.getElementById(
                "telepon-supplier"
            ).value.trim(),

        alamat:
            document.getElementById(
                "alamat-supplier"
            ).value.trim()

    };


    let result;


    if (id) {

        result =
            await dbClient

                .from("supplier")

                .update(data)

                .eq(
                    "supplier_id",
                    id
                );

    } else {

        result =
            await dbClient

                .from("supplier")

                .insert(data);

    }


    if (result.error) {

        console.error(result.error);

        showToast(
            result.error.message
        );

        return;

    }


    closeModal("supplier-modal");

    resetSupplierForm();

    await loadSuppliers();

    await loadDashboard();


    showToast(
        id
        ?
        "Supplier berhasil diperbarui"
        :
        "Supplier berhasil ditambahkan"
    );

}


function resetSupplierForm() {

    document
        .getElementById(
            "supplier-form"
        )
        .reset();


    document.getElementById(
        "supplier-id"
    ).value = "";


    document.getElementById(
        "supplier-modal-title"
    ).textContent =
        "Tambah Supplier";

}


window.editSupplier =
    function(id) {

        const supplier =
            suppliers.find(
                s =>
                    s.supplier_id == id
            );


        if (!supplier) return;


        document.getElementById(
            "supplier-id"
        ).value =
            supplier.supplier_id;


        document.getElementById(
            "nama-supplier"
        ).value =
            supplier.nama_supplier;


        document.getElementById(
            "telepon-supplier"
        ).value =
            supplier.no_telepon || "";


        document.getElementById(
            "alamat-supplier"
        ).value =
            supplier.alamat || "";


        document.getElementById(
            "supplier-modal-title"
        ).textContent =
            "Edit Supplier";


        openModal(
            "supplier-modal"
        );

    };


window.deleteSupplier =
    async function(id) {

        const yakin =
            confirm(
                "Apakah supplier ini ingin dihapus?"
            );


        if (!yakin) return;


        const {
            error
        } = await dbClient

            .from("supplier")

            .delete()

            .eq(
                "supplier_id",
                id
            );


        if (error) {

            console.error(error);

            showToast(
                "Supplier tidak dapat dihapus"
            );

            return;

        }


        await loadSuppliers();


        showToast(
            "Supplier berhasil dihapus"
        );

    };


// =====================================================
// TRANSACTION
// =====================================================

function initTransactionEvents() {

    document
        .getElementById(
            "btn-tambah-transaksi"
        )
        .addEventListener(
            "click",
            openTransactionModal
        );


    document
        .getElementById(
            "btn-tambah-item"
        )
        .addEventListener(
            "click",
            addTransactionItem
        );


    document
        .getElementById(
            "transaksi-form"
        )
        .addEventListener(
            "submit",
            saveTransaction
        );


    document
        .getElementById(
            "tipe-transaksi"
        )
        .addEventListener(
            "change",
            () => {
                toggleKategoriTransaksi();
                updateTransactionPrices();
            }
        );

    document
        .getElementById("jumlah-bayar-transaksi")
        .addEventListener("input", () => hitungKembalian());

    toggleKategoriTransaksi();

}


function toggleKategoriTransaksi() {

    const isSale = document.getElementById("tipe-transaksi").value === "KELUAR";
    const supplierGroup = document.getElementById("supplier-transaksi-group");
    const customerGroup = document.getElementById("pelanggan-transaksi-group");
    const changeGroup = document.getElementById("kembalian-transaksi-group");
    const paymentFields = document.getElementById("payment-transaksi-group");
    const methodSelect = document.getElementById("metode-pembayaran-transaksi");

    supplierGroup.classList.toggle("hidden", isSale);
    customerGroup.classList.toggle("hidden", !isSale);
    changeGroup.classList.toggle("hidden", !isSale);
    paymentFields.classList.toggle("supplier-payment", !isSale);

    document.getElementById("nama-pelanggan-transaksi").required = isSale;
    methodSelect.required = true;
    document.getElementById("jumlah-bayar-transaksi").required = isSale;
    document.getElementById("jumlah-bayar-opsional").classList.toggle("hidden", isSale);

    [...methodSelect.options].forEach(option => {
        const optionMode = option.dataset.paymentMode;
        option.hidden = Boolean(optionMode && optionMode !== (isSale ? "sale" : "supplier"));
    });

    if (methodSelect.selectedOptions[0]?.hidden) {
        methodSelect.value = "";
    }

    hitungKembalian();

}


function openTransactionModal() {

    document
        .getElementById(
            "transaksi-form"
        )
        .reset();

    document.getElementById("transaksi-edit-id").value = "";
    document.getElementById("transaksi-modal-title").textContent = "Transaksi Baru";
    document.getElementById("transaksi-submit-button").textContent = "Simpan Transaksi";


    document.getElementById(
        "transaction-items"
    ).innerHTML = "";


    addTransactionItem();

    toggleKategoriTransaksi();

    calculateTransactionTotal();


    openModal(
        "transaksi-modal"
    );

}


function addTransactionItem() {

    const container =
        document.getElementById(
            "transaction-items"
        );


    const item =
        document.createElement("div");


    item.className =
        "transaction-item";


    const productOptions =
        products.map(
            product => `
                <option
                    value="${product.produk_id}"
                    data-buy="${product.harga_beli}"
                    data-sell="${product.harga_jual}"
                >
                    ${escapeHTML(
                        product.kode_produk
                    )}
                    -
                    ${escapeHTML(
                        product.nama_produk
                    )}
                    (Stok: ${product.stok})
                </option>
            `
        ).join("");


    item.innerHTML = `

        <div>

            <label>
                Produk
            </label>

            <select class="item-product">

                <option value="">
                    Pilih produk
                </option>

                ${productOptions}

            </select>

        </div>


        <div>

            <label>
                Jumlah
            </label>

            <input
                type="number"
                class="item-quantity"
                min="1"
                value="1"
            >

        </div>


        <div>

            <label>
                Harga
            </label>

            <input
                type="number"
                class="item-price"
                min="0"
                value="0"
            >

        </div>


        <button
            type="button"
            class="remove-item"
            title="Hapus"
        >
            ×
        </button>

    `;


    container.appendChild(item);


    const productSelect =
        item.querySelector(
            ".item-product"
        );


    productSelect.addEventListener(
        "change",
        () => {

            const option =
                productSelect
                    .selectedOptions[0];


            if (!option) return;


            const tipe =
                document.getElementById(
                    "tipe-transaksi"
                ).value;


            const price =
                tipe === "MASUK"
                ?
                option.dataset.buy
                :
                option.dataset.sell;


            item.querySelector(
                ".item-price"
            ).value =
                price || 0;


            calculateTransactionTotal();

        }
    );


    item.querySelector(
        ".item-quantity"
    ).addEventListener(
        "input",
        calculateTransactionTotal
    );


    item.querySelector(
        ".item-price"
    ).addEventListener(
        "input",
        calculateTransactionTotal
    );


    item.querySelector(
        ".remove-item"
    ).addEventListener(
        "click",
        () => {

            item.remove();

            calculateTransactionTotal();

        }
    );

}


function updateTransactionPrices() {

    const tipe =
        document.getElementById(
            "tipe-transaksi"
        ).value;


    document
        .querySelectorAll(
            ".transaction-item"
        )
        .forEach(item => {

            const select =
                item.querySelector(
                    ".item-product"
                );


            const option =
                select.selectedOptions[0];


            if (!option) return;


            const price =
                tipe === "MASUK"
                ?
                option.dataset.buy
                :
                option.dataset.sell;


            item.querySelector(
                ".item-price"
            ).value =
                price || 0;

        });


    calculateTransactionTotal();

}


function calculateTransactionTotal() {

    const total = getTransactionTotal();

    document.getElementById(
        "transaction-total"
    ).textContent = rupiah(total);

    hitungKembalian(total);

    return total;

}


function getTransactionTotal() {

    let total = 0;


    document
        .querySelectorAll(
            ".transaction-item"
        )
        .forEach(item => {

            const quantity =
                Number(
                    item.querySelector(
                        ".item-quantity"
                    ).value
                ) || 0;


            const price =
                Number(
                    item.querySelector(
                        ".item-price"
                    ).value
                ) || 0;


            total +=
                quantity * price;

        });


    return total;

}


function hitungKembalian(total = getTransactionTotal()) {

    const amount = Number(
        document.getElementById("jumlah-bayar-transaksi").value
    ) || 0;
    const change = amount - total;

    document.getElementById("kembalian-transaksi").value = rupiah(change);

}


async function saveTransaction(event) {

    event.preventDefault();

    const editId = Number(
        document.getElementById("transaksi-edit-id").value
    ) || null;
    let originalTransaction = null;

    if (editId) {
        const { data, error } = await dbClient
            .from("transaksi")
            .select("*, detail_transaksi(produk_id, jumlah, harga)")
            .eq("transaksi_id", editId)
            .single();

        if (error || !data) {
            showToast(`Gagal memuat transaksi: ${error?.message || "Transaksi tidak ditemukan."}`);
            return;
        }

        originalTransaction = data;
    }


    const tipe =
        document.getElementById(
            "tipe-transaksi"
        ).value;


    const supplierValue =
        document.getElementById(
            "supplier-transaksi"
        ).value;


    const supplierId =
        tipe === "MASUK" && supplierValue
        ?
        Number(supplierValue)
        :
        null;

    const namaPelanggan = document
        .getElementById("nama-pelanggan-transaksi")
        .value.trim();
    const noTeleponPelanggan = document
        .getElementById("telepon-pelanggan-transaksi")
        .value.trim();
    const metodePembayaran = document
        .getElementById("metode-pembayaran-transaksi")
        .value;
    const jumlahBayarField = document.getElementById("jumlah-bayar-transaksi");
    const jumlahBayar = jumlahBayarField.value.trim() !== ""
        ? jumlahBayarField.valueAsNumber
        : null;


    const keterangan =
        document.getElementById(
            "keterangan-transaksi"
        ).value.trim();

    const total = getTransactionTotal();
    const totalTransaksi = total;

    console.log("DEBUG jumlahBayar:", jumlahBayar, "total:", total);

    if (!metodePembayaran) {
        showToast("Pilih metode pembayaran");
        return;
    }

    if (tipe === "KELUAR") {
        if (!namaPelanggan) {
            showToast("Nama pelanggan wajib diisi");
            return;
        }

        if (jumlahBayar === null || !Number.isFinite(jumlahBayar)) {
            showToast("Masukkan jumlah bayar pelanggan");
            return;
        }

        if (jumlahBayar < totalTransaksi) {
            showToast("Jumlah bayar belum mencukupi total transaksi");
            return;
        }
    } else if (jumlahBayar !== null && (!Number.isFinite(jumlahBayar) || jumlahBayar < 0)) {
        showToast("Jumlah bayar harus bernilai nol atau lebih");
        return;
    }


    const itemElements =
        document.querySelectorAll(
            ".transaction-item"
        );


    if (itemElements.length === 0) {

        showToast(
            "Tambahkan minimal satu produk"
        );

        return;

    }


    const items = [];


    for (
        const element
        of itemElements
    ) {

        const produkId =
            Number(
                element.querySelector(
                    ".item-product"
                ).value
            );


        const jumlah =
            Number(
                element.querySelector(
                    ".item-quantity"
                ).value
            );


        const harga =
            Number(
                element.querySelector(
                    ".item-price"
                ).value
            );


        if (
            !produkId ||
            jumlah <= 0 ||
            harga < 0
        ) {

            showToast(
                "Lengkapi detail transaksi"
            );

            return;

        }


        items.push({

            produk_id:
                produkId,

            jumlah:
                jumlah,

            harga:
                harga

        });

    }


    const transactionFields = {
        tipe_transaksi: tipe,
        supplier_id: supplierId,
        keterangan: keterangan || null,
        total: totalTransaksi,
        nama_pelanggan: tipe === "KELUAR" ? namaPelanggan : null,
        no_telepon_pelanggan: tipe === "KELUAR" ? noTeleponPelanggan || null : null,
        metode_pembayaran: metodePembayaran,
        jumlah_bayar: jumlahBayar,
        kembalian: tipe === "KELUAR" ? Math.max(jumlahBayar - totalTransaksi, 0) : null
    };
    let transactionNumber;

    if (editId) {
        const { error } = await updateExistingTransaction(
            editId,
            originalTransaction,
            transactionFields,
            items
        );

        if (error) {
            console.error(error);
            showToast(error);
            return;
        }

        transactionNumber = originalTransaction.nomor_transaksi;
    } else {
        const { data, error } = await dbClient.rpc(
            "proses_transaksi",
            {
                p_tipe: tipe,
                p_supplier_id: supplierId,
                p_keterangan: keterangan,
                p_items: items,
                p_nama_pelanggan: tipe === "KELUAR" ? namaPelanggan : null,
                p_no_telepon_pelanggan: tipe === "KELUAR" ? noTeleponPelanggan || null : null,
                p_metode_pembayaran: metodePembayaran,
                p_jumlah_bayar: jumlahBayar
            }
        );

console.log("=== RPC DEBUG ===");
console.log("p_items:", JSON.stringify(items));
console.log("p_jumlah_bayar:", jumlahBayar);
console.log("data:", JSON.stringify(data));
console.log("error.message:", error?.message);
console.log("error.details:", error?.details);
console.log("error.hint:", error?.hint);
console.log("error.code:", error?.code);
        if (error) {
            console.error(error);
            showToast(error.message);
            return;
        }

        transactionNumber = data.nomor_transaksi;
    }


    document.getElementById("transaksi-form").reset();
    document.getElementById("transaksi-edit-id").value = "";
    document.getElementById("transaction-items").innerHTML = "";
    document.getElementById("transaksi-modal-title").textContent = "Transaksi Baru";
    document.getElementById("transaksi-submit-button").textContent = "Simpan Transaksi";
    toggleKategoriTransaksi();

    closeModal(
        "transaksi-modal"
    );


    await loadProducts();

    await loadTransactions();

    await loadDashboard();

    await loadReport();


    showToast(
        `Transaksi ${transactionNumber} berhasil ${editId ? "diperbarui" : "disimpan"}`
    );

}


async function calculateTransactionStockChanges(previousTransaction, nextType, nextItems = []) {

    const previousItems = previousTransaction.detail_transaksi || [];
    const productIds = [...new Set([
        ...previousItems.map(item => Number(item.produk_id)),
        ...nextItems.map(item => Number(item.produk_id))
    ])];

    if (productIds.length === 0) {
        return { changes: [], error: null };
    }

    const { data: productRows, error } = await dbClient
        .from("produk")
        .select("produk_id, nama_produk, stok")
        .in("produk_id", productIds);

    if (error) {
        return { changes: [], error: error.message };
    }

    if ((productRows || []).length !== productIds.length) {
        return { changes: [], error: "Sebagian produk transaksi tidak ditemukan." };
    }

    const previousEffects = new Map();
    const nextEffects = new Map();
    const previousDirection = previousTransaction.tipe_transaksi === "MASUK" ? 1 : -1;
    const nextDirection = nextType === "MASUK" ? 1 : nextType === "KELUAR" ? -1 : 0;

    previousItems.forEach(item => {
        const productId = Number(item.produk_id);
        previousEffects.set(
            productId,
            (previousEffects.get(productId) || 0) + previousDirection * Number(item.jumlah)
        );
    });

    nextItems.forEach(item => {
        const productId = Number(item.produk_id);
        nextEffects.set(
            productId,
            (nextEffects.get(productId) || 0) + nextDirection * Number(item.jumlah)
        );
    });

    const changes = [];

    for (const product of productRows) {
        const previousStock = Number(product.stok);
        const nextStock = previousStock
            - (previousEffects.get(Number(product.produk_id)) || 0)
            + (nextEffects.get(Number(product.produk_id)) || 0);

        if (nextStock < 0) {
            return {
                changes: [],
                error: `Stok ${product.nama_produk} tidak cukup untuk perubahan transaksi.`
            };
        }

        if (nextStock !== previousStock) {
            changes.push({
                produkId: Number(product.produk_id),
                previousStock,
                nextStock
            });
        }
    }

    return { changes, error: null };

}


async function restoreProductStocks(changes) {

    let restored = true;

    for (const change of [...changes].reverse()) {
        const { error } = await dbClient
            .from("produk")
            .update({ stok: change.previousStock })
            .eq("produk_id", change.produkId);

        if (error) {
            restored = false;
            console.error("Gagal memulihkan stok:", error);
        }
    }

    return restored;

}


async function applyProductStockChanges(changes) {

    const applied = [];

    for (const change of changes) {
        const { data, error } = await dbClient
            .from("produk")
            .update({ stok: change.nextStock })
            .eq("produk_id", change.produkId)
            .select("produk_id")
            .maybeSingle();

        if (error || !data) {
            await restoreProductStocks(applied);
            return { applied: [], error: error?.message || "Stok produk tidak dapat diperbarui." };
        }

        applied.push(change);
    }

    return { applied, error: null };

}


async function updateExistingTransaction(transactionId, previousTransaction, nextFields, nextItems) {

    const { changes, error: stockPlanError } = await calculateTransactionStockChanges(
        previousTransaction,
        nextFields.tipe_transaksi,
        nextItems
    );

    if (stockPlanError) {
        return { error: stockPlanError };
    }

    const { applied, error: stockUpdateError } = await applyProductStockChanges(changes);

    if (stockUpdateError) {
        return { error: stockUpdateError };
    }

    const previousFields = {
        tipe_transaksi: previousTransaction.tipe_transaksi,
        supplier_id: previousTransaction.supplier_id,
        keterangan: previousTransaction.keterangan,
        total: previousTransaction.total,
        nama_pelanggan: previousTransaction.nama_pelanggan,
        no_telepon_pelanggan: previousTransaction.no_telepon_pelanggan,
        metode_pembayaran: previousTransaction.metode_pembayaran,
        jumlah_bayar: previousTransaction.jumlah_bayar,
        kembalian: previousTransaction.kembalian
    };

    const { data: updatedTransaction, error: headerError } = await dbClient
        .from("transaksi")
        .update(nextFields)
        .eq("transaksi_id", transactionId)
        .select("transaksi_id")
        .maybeSingle();

    if (headerError || !updatedTransaction) {
        await restoreProductStocks(applied);
        return { error: headerError?.message || "Transaksi tidak dapat diperbarui." };
    }

    const { error: deleteDetailsError } = await dbClient
        .from("detail_transaksi")
        .delete()
        .eq("transaksi_id", transactionId);

    if (deleteDetailsError) {
        await dbClient.from("transaksi").update(previousFields).eq("transaksi_id", transactionId);
        await restoreProductStocks(applied);
        return { error: deleteDetailsError.message };
    }

    const replacementDetails = nextItems.map(item => ({
        transaksi_id: transactionId,
        produk_id: item.produk_id,
        jumlah: item.jumlah,
        harga: item.harga
    }));
    const { error: insertDetailsError } = await dbClient
        .from("detail_transaksi")
        .insert(replacementDetails);

    if (insertDetailsError) {
        await dbClient.from("detail_transaksi").delete().eq("transaksi_id", transactionId);
        const originalDetails = (previousTransaction.detail_transaksi || []).map(item => ({
            transaksi_id: transactionId,
            produk_id: item.produk_id,
            jumlah: item.jumlah,
            harga: item.harga
        }));
        const { error: restoreDetailsError } = await dbClient
            .from("detail_transaksi")
            .insert(originalDetails);
        const { error: restoreHeaderError } = await dbClient
            .from("transaksi")
            .update(previousFields)
            .eq("transaksi_id", transactionId);

        await restoreProductStocks(applied);

        if (restoreDetailsError || restoreHeaderError) {
            console.error("Gagal memulihkan transaksi setelah detail gagal disimpan:", {
                restoreDetailsError,
                restoreHeaderError
            });
        }

        return { error: insertDetailsError.message };
    }

    return { error: null };

}


async function editTransaksi(transactionId) {

    const { data: transaction, error } = await dbClient
        .from("transaksi")
        .select("*, detail_transaksi(produk_id, jumlah, harga)")
        .eq("transaksi_id", transactionId)
        .single();

    if (error || !transaction) {
        showToast(`Gagal memuat transaksi: ${error?.message || "Transaksi tidak ditemukan."}`);
        return;
    }

    document.getElementById("transaksi-form").reset();
    document.getElementById("transaction-items").innerHTML = "";
    document.getElementById("transaksi-edit-id").value = transaction.transaksi_id;
    document.getElementById("tipe-transaksi").value = transaction.tipe_transaksi;
    document.getElementById("supplier-transaksi").value = transaction.supplier_id || "";
    document.getElementById("keterangan-transaksi").value = transaction.keterangan || "";
    document.getElementById("nama-pelanggan-transaksi").value = transaction.nama_pelanggan || "";
    document.getElementById("telepon-pelanggan-transaksi").value = transaction.no_telepon_pelanggan || "";
    document.getElementById("metode-pembayaran-transaksi").value = transaction.metode_pembayaran || "";
    document.getElementById("jumlah-bayar-transaksi").value = transaction.jumlah_bayar ?? "";

    (transaction.detail_transaksi || []).forEach(detail => {
        addTransactionItem();
        const rows = document.querySelectorAll(".transaction-item");
        const row = rows[rows.length - 1];
        row.querySelector(".item-product").value = String(detail.produk_id);
        row.querySelector(".item-quantity").value = detail.jumlah;
        row.querySelector(".item-price").value = detail.harga;
    });

    if (!transaction.detail_transaksi?.length) {
        addTransactionItem();
    }

    document.getElementById("transaksi-modal-title").textContent = "Edit Transaksi";
    document.getElementById("transaksi-submit-button").textContent = "Simpan Perubahan";
    toggleKategoriTransaksi();
    calculateTransactionTotal();
    openModal("transaksi-modal");

}


async function deleteTransaksi(transactionId) {

    if (!window.confirm("Yakin hapus transaksi ini?")) {
        return;
    }

    const { data: transaction, error } = await dbClient
        .from("transaksi")
        .select("*, detail_transaksi(produk_id, jumlah)")
        .eq("transaksi_id", transactionId)
        .single();

    if (error || !transaction) {
        showToast(`Gagal memuat transaksi: ${error?.message || "Transaksi tidak ditemukan."}`);
        return;
    }

    const { data: supplierReturns, error: supplierReturnsError } = await dbClient
        .from("retur_supplier")
        .select("*")
        .eq("transaksi_id", transactionId);

    if (supplierReturnsError) {
        showToast(`Gagal memuat retur supplier terkait: ${supplierReturnsError.message}`);
        return;
    }

    const supplierReturnIds = (supplierReturns || []).map(retur => retur.retur_supplier_id);
    let supplierReturnDetails = [];
    if (supplierReturnIds.length > 0) {
        const { data, error: supplierReturnDetailsError } = await dbClient
            .from("detail_retur_supplier")
            .select("*")
            .in("retur_supplier_id", supplierReturnIds);

        if (supplierReturnDetailsError) {
            showToast(`Gagal memuat rincian retur supplier: ${supplierReturnDetailsError.message}`);
            return;
        }
        supplierReturnDetails = data || [];
    }

    if (supplierReturnIds.length > 0 && transaction.tipe_transaksi !== "MASUK") {
        showToast("Retur supplier hanya boleh terkait transaksi masuk. Periksa data transaksi.");
        return;
    }

    const transactionForStockUpdate = {
        ...transaction,
        detail_transaksi: [
            ...(transaction.detail_transaksi || []),
            ...supplierReturnDetails.map(detail => ({
                produk_id: detail.produk_id,
                jumlah: -Number(detail.jumlah)
            }))
        ]
    };

    const { changes, error: stockPlanError } = await calculateTransactionStockChanges(
        transactionForStockUpdate,
        null,
        []
    );

    if (stockPlanError) {
        showToast(stockPlanError);
        return;
    }

    const { applied, error: stockUpdateError } = await applyProductStockChanges(changes);

    if (stockUpdateError) {
        showToast(stockUpdateError);
        return;
    }

    let supplierDetailsDeleted = false;
    let supplierHeadersDeleted = false;

    if (supplierReturnIds.length > 0 && supplierReturnDetails.length > 0) {
        const { error: deleteSupplierDetailsError } = await dbClient
            .from("detail_retur_supplier")
            .delete()
            .in("retur_supplier_id", supplierReturnIds);

        if (deleteSupplierDetailsError) {
            const stocksRestored = await restoreProductStocks(applied);
            showToast(
                `Gagal menghapus rincian retur supplier: ${deleteSupplierDetailsError.message}` +
                (stocksRestored ? "" : " Stok perlu diperiksa karena pemulihan gagal.")
            );
            return;
        }
        supplierDetailsDeleted = true;
    }

    if (supplierReturnIds.length > 0) {
        const { error: deleteSupplierHeadersError } = await dbClient
            .from("retur_supplier")
            .delete()
            .eq("transaksi_id", transactionId);

        if (deleteSupplierHeadersError) {
            const restoreErrors = [];
            if (supplierDetailsDeleted) {
                const { error: restoreDetailsError } = await dbClient
                    .from("detail_retur_supplier")
                    .insert(supplierReturnDetails);
                if (restoreDetailsError) restoreErrors.push(restoreDetailsError.message);
            }
            if (!await restoreProductStocks(applied)) {
                restoreErrors.push("Stok produk gagal dipulihkan.");
            }
            showToast(
                `Gagal menghapus retur supplier: ${deleteSupplierHeadersError.message}` +
                (restoreErrors.length ? ` Pemulihan gagal: ${restoreErrors.join("; ")}` : "")
            );
            return;
        }
        supplierHeadersDeleted = true;
    }

    const { data: deletedTransaction, error: deleteError } = await dbClient
        .from("transaksi")
        .delete()
        .eq("transaksi_id", transactionId)
        .select("transaksi_id")
        .maybeSingle();

    if (deleteError || !deletedTransaction) {
        const restoreErrors = [];
        if (supplierHeadersDeleted) {
            const { error: restoreHeadersError } = await dbClient
                .from("retur_supplier")
                .insert(supplierReturns);
            if (restoreHeadersError) restoreErrors.push(restoreHeadersError.message);
        }
        if (supplierDetailsDeleted) {
            const { error: restoreDetailsError } = await dbClient
                .from("detail_retur_supplier")
                .insert(supplierReturnDetails);
            if (restoreDetailsError) restoreErrors.push(restoreDetailsError.message);
        }
        if (!await restoreProductStocks(applied)) {
            restoreErrors.push("Stok produk gagal dipulihkan.");
        }
        showToast(
            (deleteError?.message || "Transaksi tidak dapat dihapus.") +
            (restoreErrors.length ? ` Pemulihan gagal: ${restoreErrors.join("; ")}` : "")
        );
        return;
    }

    await loadProducts();
    await loadTransactions();
    await loadDashboard();
    await loadReport();
    await loadRiwayatReturSupplier();
    showToast(`Transaksi ${transaction.nomor_transaksi} berhasil dihapus`);

}


// =====================================================
// LOAD TRANSACTIONS
// =====================================================

async function loadTransactions() {

    const {
        data,
        error
    } = await dbClient

        .from("transaksi")

        .select("*, supplier(nama_supplier), detail_transaksi(jumlah, harga)")

        .order(
            "transaksi_id",
            {
                ascending: false
            }
        );


    if (error) {

        console.error(error);

        document.getElementById(
            "transaksi-table"
        ).innerHTML = `
            <tr>
                <td colspan="9">
                    <div class="empty-state">
                        Gagal memuat transaksi: ${escapeHTML(error.message)}
                    </div>
                </td>
            </tr>
        `;

        return;

    }


    const tbody =
        document.getElementById(
            "transaksi-table"
        );


    if (!data || data.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="9">
                    <div class="empty-state">
                        Belum ada transaksi.
                    </div>
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        data.map(
            (trx, index) => {

                const total = Number(trx.total) || (trx.detail_transaksi || []).reduce(
                    (sum, detail) => sum + Number(detail.jumlah) * Number(detail.harga),
                    0
                );
                const transactionParty = trx.tipe_transaksi === "KELUAR"
                    ? trx.nama_pelanggan || "Pelanggan Umum"
                    : trx.supplier?.nama_supplier || "-";
                const transactionNumber = String(trx.nomor_transaksi || "");
                const transactionNumberHead = escapeHTML(transactionNumber.slice(0, 18));
                const transactionNumberTail = escapeHTML(transactionNumber.slice(18));

                return `
                    <tr>

                        <td>
                            ${index + 1}
                        </td>

                        <td class="transaction-number-cell">
                            <strong class="transaction-number-head">${transactionNumberHead}</strong>
                            ${transactionNumberTail
                                ? `<span class="transaction-number-tail">${transactionNumberTail}</span>`
                                : ""}
                        </td>

                        <td>
                            ${formatDate(
                                trx.tanggal
                            )}
                        </td>

                        <td>

                            ${
                                trx.tipe_transaksi
                                === "MASUK"
                                ?
                                `<span class="badge badge-masuk">
                                    Barang Masuk
                                </span>`
                                :
                                `<span class="badge badge-keluar">
                                    Barang Keluar
                                </span>`
                            }

                        </td>

                        <td>
                            ${escapeHTML(
                                transactionParty
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                trx.metode_pembayaran || "-"
                            )}
                        </td>

                        <td>
                            <span class="badge badge-masuk">Lunas</span>
                        </td>

                        <td>
                            <strong>
                                ${rupiah(total)}
                            </strong>
                        </td>

                        <td>
                            <div class="action-group">
                                <button type="button" class="action-btn print-btn" onclick="cetakStruk(${Number(trx.transaksi_id)})" title="Cetak struk" aria-label="Cetak struk">🖨️</button>
                                <button type="button" class="action-btn edit-btn" onclick="editTransaksi(${Number(trx.transaksi_id)})" title="Edit transaksi" aria-label="Edit transaksi">✏️</button>
                                <button type="button" class="action-btn delete-btn" onclick="deleteTransaksi(${Number(trx.transaksi_id)})" title="Hapus transaksi" aria-label="Hapus transaksi">🗑️</button>
                            </div>
                        </td>

                    </tr>
                `;

            }
        ).join("");

}


function cetakStruk(transactionId) {
    return printReceipt(transactionId);
}


async function printReceipt(transactionId) {

    const printWindow = window.open("", "_blank", "width=420,height=700");

    if (!printWindow) {
        showToast("Izinkan pop-up untuk mencetak struk.");
        return;
    }

    const { data: transaction, error } = await dbClient
        .from("transaksi")
        .select("*, supplier(nama_supplier), detail_transaksi(jumlah, harga, subtotal, produk(nama_produk))")
        .eq("transaksi_id", transactionId)
        .single();

    if (error || !transaction) {
        printWindow.close();
        showToast(`Gagal memuat struk: ${error?.message || "Transaksi tidak ditemukan."}`);
        return;
    }

    const details = transaction.detail_transaksi || [];
    const total = Number(transaction.total) || details.reduce(
        (sum, detail) => sum + Number(detail.subtotal || detail.jumlah * detail.harga),
        0
    );
    const paidAmountValue = transaction.jumlah_bayar ?? transaction.bayar ?? transaction.amount_paid;
    const paidAmount = paidAmountValue === undefined || paidAmountValue === null
        ? null
        : Number(paidAmountValue);
    const storedChange = transaction.kembalian ?? transaction.change ?? null;
    const changeAmount = paidAmount !== null && Number.isFinite(paidAmount)
        ? Math.max(paidAmount - total, 0)
        : storedChange;
    const lineItems = details.map(detail => {
        const product = Array.isArray(detail.produk) ? detail.produk[0] : detail.produk;
        const productName = escapeHTML(product?.nama_produk || "Produk");
        const quantity = Number(detail.jumlah) || 0;
        const price = Number(detail.harga) || 0;

        return `
            <div class="receipt-item">
                <div class="receipt-item-name">${productName}</div>
                <div class="receipt-item-detail">
                    <span class="receipt-qty-price">${quantity} x ${rupiah(price)}</span>
                    <span class="receipt-subtotal">${rupiah(Number(detail.subtotal) || quantity * price)}</span>
                </div>
            </div>
        `;
    }).join("");
    const supplier = Array.isArray(transaction.supplier)
        ? transaction.supplier[0]
        : transaction.supplier;
    const isSale = transaction.tipe_transaksi === "KELUAR";
    const receiptDate = new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }).format(new Date(transaction.created_at || transaction.tanggal));
    const partyRows = isSale
        ? `
            <div class="struk-row"><span class="struk-label">Nama</span><span class="struk-value">${escapeHTML(transaction.nama_pelanggan || "Pelanggan Umum")}</span></div>
            <div class="struk-row"><span class="struk-label">Telp</span><span class="struk-value">${escapeHTML(transaction.no_telepon_pelanggan || "-")}</span></div>
        `
        : `<div class="struk-row"><span class="struk-label">Supplier</span><span class="struk-value">${escapeHTML(supplier?.nama_supplier || "-")}</span></div>`;
    const methodRow = transaction.metode_pembayaran
        ? `<div class="struk-row"><span class="struk-label">Metode</span><span class="struk-value">${escapeHTML(transaction.metode_pembayaran)}</span></div>`
        : "";
    const paymentRows = `
        ${paidAmount === undefined || paidAmount === null ? "" : `
            <div class="struk-row">
                <span class="struk-label">Jumlah Bayar</span>
                <span class="struk-value">${rupiah(Number(paidAmount))}</span>
            </div>
        `}
        ${changeAmount === null ? "" : `
            <div class="struk-row">
                <span class="struk-label">Kembalian</span>
                <span class="struk-value">${rupiah(Number(changeAmount))}</span>
            </div>
        `}
    `;
    const receiptStyles = `
        * { box-sizing: border-box; }
        @page { size: 80mm auto; margin: 0; }
        html, body { min-height: 100%; margin: 0; padding: 0; }
        body.receipt-print {
            width: 100%;
            color: #000;
            background: #edf0eb;
            font-family: "Courier New", monospace;
            font-size: 11px;
            line-height: 1.5;
        }
        .receipt {
            width: 80mm;
            max-width: 100%;
            margin: 0 auto;
            padding: 20px;
            background: #fff;
        }
        .receipt-head { padding-bottom: 10px; border-bottom: 1px dashed #999; text-align: center; }
        .receipt-logo { margin-bottom: 3px; font-size: 18px; line-height: 1; }
        .receipt-head h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: 2px; }
        .receipt-head p { margin: 0; }
        .receipt-subtitle { margin-bottom: 6px !important; color: #666; font-size: 10px; }
        .receipt-title { margin: 12px 0 4px; text-align: center; font-size: 12px; font-weight: 700; }
        .struk-section { padding: 8px 0; border-bottom: 1px dashed #999; }
        .struk-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
        .struk-label { flex: 0 0 35%; color: #444; font-size: 10px; font-weight: 700; text-transform: uppercase; }
        .struk-value { flex: 1; min-width: 0; text-align: right; overflow-wrap: anywhere; }
        .receipt-items-head { margin-bottom: 4px; color: #444; font-size: 10px; font-weight: 700; }
        .receipt-item { padding: 5px 0; overflow-wrap: anywhere; }
        .receipt-item-name { font-weight: 700; }
        .receipt-item-detail { display: flex; justify-content: space-between; gap: 8px; }
        .receipt-qty-price { min-width: 0; overflow-wrap: anywhere; }
        .receipt-subtotal { flex: 0 0 auto; text-align: right; }
        .receipt-summary .struk-row:last-child { padding-top: 3px; }
        .receipt-total .struk-label, .receipt-total .struk-value { color: #000; font-size: 12px; font-weight: 700; }
        .receipt-foot { padding-top: 12px; color: #444; text-align: center; font-size: 10px; font-style: italic; }
        .receipt-foot p { margin: 0; }
        @media screen {
            body.receipt-print { width: 100%; min-height: 100vh; padding: 18px 0; }
            .receipt { box-shadow: 0 4px 18px rgba(25, 35, 28, 0.16); }
        }
        @media print {
            html, body.receipt-print { width: 80mm; min-width: 80mm; min-height: 0; padding: 0; background: #fff; color: #000; }
            .receipt { width: 80mm; max-width: none; margin: 0; padding: 5mm; box-shadow: none; }
        }
    `;

    printWindow.document.open();
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Struk ${escapeHTML(transaction.nomor_transaksi)}</title>
            <style>${receiptStyles}</style>
        </head>
        <body class="receipt-print">
            <main class="receipt">
                <header class="receipt-head">
                    <div class="receipt-logo">💄</div>
                    <h1>GlowStock</h1>
                    <p class="receipt-subtitle">Sistem Persediaan Kosmetik</p>
                    <p>Jl. Kosmetik Indah No. 123, Bandung</p>
                    <p>Telp: 085712345432</p>
                </header>
                <div class="receipt-title">${isSale ? "STRUK PEMBELIAN" : "STRUK PEMASUKAN"}</div>
                <section class="struk-section">
                    <div class="struk-row"><span class="struk-label">No. Struk</span><span class="struk-value">${escapeHTML(transaction.nomor_transaksi)}</span></div>
                    <div class="struk-row"><span class="struk-label">Tanggal</span><span class="struk-value">${receiptDate}</span></div>
                    ${methodRow}
                </section>
                <section class="struk-section">
                    ${partyRows}
                </section>
                <section class="struk-section receipt-items">
                    <div class="receipt-items-head">RINCIAN PRODUK</div>
                    ${lineItems}
                </section>
                <section class="struk-section receipt-summary">
                    <div class="struk-row receipt-total"><span class="struk-label">Total</span><span class="struk-value">${rupiah(total)}</span></div>
                    ${paymentRows}
                </section>
                <footer class="receipt-foot">
                    <p>Setiap produk adalah awal</p>
                    <p>perjalanan kecantikanmu.</p>
                    <p>Terima kasih telah mempercayai GlowStock 💄</p>
                    <p>Selamat Berbelanja ✨</p>
                </footer>
            </main>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.setTimeout(() => printWindow.print(), 350);

}


// =====================================================
// DASHBOARD
// =====================================================

async function loadDashboard() {

    const metricIds = [
        "total-produk",
        "total-stok",
        "nilai-persediaan",
        "total-transaksi"
    ];

    metricIds.forEach(id => {
        document.getElementById(id).textContent = "...";
    });

    const {
        data: productData,
        error: productError
    } = await dbClient

        .from("produk")

        .select(
            "produk_id, stok, harga_beli, stok_minimum, kode_produk, nama_produk, tanggal_kadaluarsa"
        );


    if (productError) {

        console.error(productError);

        metricIds.forEach(id => {
            document.getElementById(id).textContent = "-";
        });

        showToast(
            `Gagal memuat produk: ${productError.message}`
        );

        return;

    }


    const productsDashboard =
        productData || [];

    await initCharts();


    const totalProduk =
        productsDashboard.length;


    const totalStok =
        productsDashboard.reduce(
            (sum, product) =>
                sum + Number(product.stok),
            0
        );


    const nilaiPersediaan =
        productsDashboard.reduce(
            (sum, product) =>
                sum +
                (
                    Number(product.stok)
                    *
                    Number(product.harga_beli)
                ),
            0
        );


    document.getElementById(
        "total-produk"
    ).textContent =
        totalProduk;


    document.getElementById(
        "total-stok"
    ).textContent =
        totalStok;


    document.getElementById(
        "nilai-persediaan"
    ).textContent =
        rupiah(nilaiPersediaan);


    const {
        count: totalTransaksi,
        error: transactionError
    } = await dbClient

        .from("transaksi")

        .select(
            "transaksi_id",
            {
                count: "exact",
                head: true
            }
        );


    if (transactionError) {

        console.error(transactionError);

        document.getElementById(
            "total-transaksi"
        ).textContent = "-";

        showToast(
            `Gagal memuat transaksi: ${transactionError.message}`
        );

        return;

    }


    document.getElementById(
        "total-transaksi"
    ).textContent =
        totalTransaksi || 0;


    renderLowStock(
        productsDashboard
    );

    renderExpiredProducts(productsDashboard);


    loadRecentTransactions();

}

function renderExpiredProducts(productList = products) {
    const container = document.getElementById("expired-list");
    if (!container) return;

    const today = new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const expiringProducts = productList
        .filter(product => product.tanggal_kadaluarsa)
        .map(product => {
            const dateValue = String(product.tanggal_kadaluarsa).slice(0, 10);
            const expiryDate = new Date(`${dateValue}T00:00:00Z`);
            if (Number.isNaN(expiryDate.getTime())) return null;

            return {
                product,
                expiryDate,
                daysUntilExpiry: Math.floor((expiryDate.getTime() - todayUtc) / 86400000)
            };
        })
        .filter(item => item && item.daysUntilExpiry <= 60)
        .sort((a, b) => a.expiryDate.getTime() - b.expiryDate.getTime());

    if (expiringProducts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                Tidak ada produk yang mendekati kadaluarsa.
            </div>
        `;
        return;
    }

    container.innerHTML = expiringProducts.map(({ product, expiryDate, daysUntilExpiry }) => {
        const status = daysUntilExpiry < 0
            ? `Kadaluarsa ${Math.abs(daysUntilExpiry)} hari lalu`
            : daysUntilExpiry === 0
                ? "Kadaluarsa hari ini"
                : `Sisa ${daysUntilExpiry} hari`;

        return `
            <div class="low-stock-item">
                <div>
                    <div class="product-name">${escapeHTML(product.nama_produk || "Produk tanpa nama")}</div>
                    <div class="product-code">${escapeHTML(product.kode_produk || "-")}</div>
                    <div class="product-code">Tanggal: ${escapeHTML(formatDate(expiryDate.toISOString().slice(0, 10)))}</div>
                </div>
                <span class="stock-danger">${status}</span>
            </div>
        `;
    }).join("");
}


async function initCharts() {

    const categories = ["Makeup", "Skincare", "Bodycare", "Haircare"];
    const colors = ["#e9788e", "#31574e", "#d5a943", "#5c91a0"];
    const { data, error } = await dbClient
        .from("produk")
        .select("kategori, stok");

    if (error) {
        console.error("Gagal memuat data chart:", error);
        return;
    }

    const totalsByCategory = Object.fromEntries(
        categories.map(category => [category.toLowerCase(), { stok: 0, jumlah: 0 }])
    );

    (data || []).forEach(product => {
        const category = String(product.kategori || "").trim().toLowerCase();
        if (totalsByCategory[category]) {
            totalsByCategory[category].stok += Number(product.stok) || 0;
            totalsByCategory[category].jumlah += 1;
        }
    });

    if (!window.Chart) {
        console.error("Chart.js tidak termuat. Periksa koneksi internet.");
        return;
    }

    chartTrenStok?.destroy();
    chartKategori?.destroy();

    chartTrenStok = new Chart(
        document.getElementById("chart-tren-stok"),
        {
            type: "line",
            data: {
                labels: categories,
                datasets: [{
                    label: "Total Stok",
                    data: categories.map(category => totalsByCategory[category.toLowerCase()].stok),
                    borderColor: colors[1],
                    backgroundColor: "rgba(49, 87, 78, 0.12)",
                    pointBackgroundColor: colors,
                    pointBorderColor: colors,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    fill: true,
                    tension: 0.35
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { precision: 0 } }
                }
            }
        }
    );

    chartKategori = new Chart(
        document.getElementById("chart-kategori"),
        {
            type: "doughnut",
            data: {
                labels: categories,
                datasets: [{
                    data: categories.map(category => totalsByCategory[category.toLowerCase()].jumlah),
                    backgroundColor: colors,
                    borderColor: "#ffffff",
                    borderWidth: 3,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: { usePointStyle: true, padding: 18 }
                    }
                }
            }
        }
    );

    updateChartTheme();

}


function renderLowStock(data) {

    const container =
        document.getElementById(
            "low-stock-list"
        );


    const lowStock =
        data.filter(
            product =>
                product.stok
                <= product.stok_minimum
        );


    if (lowStock.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                ${data.length === 0
                    ? "Belum ada produk. Tambahkan produk untuk mulai memantau stok."
                    : "Semua stok masih aman ✨"
                }
            </div>
        `;

        return;

    }


    container.innerHTML =
        lowStock
            .slice(0, 5)
            .map(
                product => `

                    <div class="low-stock-item">

                        <div>

                            <div class="product-name">
                                ${escapeHTML(
                                    product.nama_produk
                                )}
                            </div>

                            <div class="product-code">
                                ${escapeHTML(
                                    product.kode_produk
                                )}
                            </div>

                        </div>

                        <span class="stock-danger">
                            Stok ${product.stok}
                        </span>

                    </div>

                `
            )
            .join("");

}


async function loadRecentTransactions() {

    const {
        data,
        error
    } = await dbClient

        .from("transaksi")

        .select("*, supplier(nama_supplier)")

        .order(
            "transaksi_id",
            {
                ascending: false
            }
        )

        .limit(5);


    if (error) {

        console.error(error);

        document.getElementById(
            "recent-transactions"
        ).innerHTML = `
            <div class="empty-state">
                Gagal memuat transaksi: ${escapeHTML(error.message)}
            </div>
        `;

        return;

    }


    const container =
        document.getElementById(
            "recent-transactions"
        );


    if (!data || data.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                Belum ada transaksi.
            </div>
        `;

        return;

    }


    container.innerHTML =
        data.map(
            trx => `

                <div class="recent-item">

                    <div>

                        <div class="product-name">
                            ${escapeHTML(
                                trx.nomor_transaksi
                            )}
                        </div>

                        <div class="product-code">
                            ${formatDate(
                                trx.tanggal
                            )}
                        </div>

                    </div>


                    <div>

                        ${
                            trx.tipe_transaksi
                            === "MASUK"
                            ?
                            `<span class="badge badge-masuk">
                                Masuk
                            </span>`
                            :
                            `<span class="badge badge-keluar">
                                Keluar
                            </span>`
                        }

                    </div>

                </div>

            `
        ).join("");

}


// =====================================================
// REPORT
// =====================================================

function initReportEvents() {
    const filterForm = document.getElementById("filter-laporan-form");
    const periodSelect = document.getElementById("filter-periode");
    const now = new Date();
    const currentMonth = String(now.getMonth() + 1).padStart(2, "0");
    const currentDate = formatDateInput(now);
    const firstOfMonth = `${now.getFullYear()}-${currentMonth}-01`;

    document.getElementById("filter-bulan").value = `${now.getFullYear()}-${currentMonth}`;
    document.getElementById("filter-tahun").value = now.getFullYear();
    document.getElementById("filter-tanggal-mulai").value = firstOfMonth;
    document.getElementById("filter-tanggal-akhir").value = currentDate;

    periodSelect.addEventListener("change", event => {
        updateReportFilterControls();
        handleFilterLaporan(event);
    });
    filterForm.addEventListener("submit", handleFilterLaporan);
    document.getElementById("btn-cetak-laporan").addEventListener("click", handlePrintLaporan);
    [
        "filter-bulan",
        "filter-tahun",
        "filter-tanggal-mulai",
        "filter-tanggal-akhir"
    ].forEach(id => {
        document.getElementById(id).addEventListener("change", handleFilterLaporan);
    });
    updateReportFilterControls();
}

function updateReportFilterControls() {
    const period = document.getElementById("filter-periode").value;
    document.getElementById("filter-bulan-wrap").classList.toggle("hidden", period !== "bulan-spesifik");
    document.getElementById("filter-tahun-wrap").classList.toggle(
        "hidden",
        period !== "tahun-spesifik" && period !== "triwulan-ini" && period !== "tahun-ini"
    );
    document.getElementById("filter-custom-wrap").classList.toggle("hidden", period !== "custom");
    document.getElementById("filter-custom-akhir-wrap").classList.toggle("hidden", period !== "custom");
}

function formatDateInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function dateFromInput(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

async function fetchReportRows(queryFactory) {
    const pageSize = 1000;
    const rows = [];

    for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await queryFactory().range(offset, offset + pageSize - 1);
        if (error) return { data: null, error };

        const page = data || [];
        rows.push(...page);
        if (page.length < pageSize) return { data: rows, error: null };
    }
}

function getSelectedReportRange() {
    const period = document.getElementById("filter-periode").value;
    const now = new Date();
    let year;
    let month;
    let start;
    let end;

    if (period === "bulan-ini" || period === "bulan-lalu") {
        year = now.getFullYear();
        month = now.getMonth() + (period === "bulan-lalu" ? 0 : 1);
        start = new Date(year, month - 1, 1);
        end = new Date(year, month, 0);
    } else if (period === "triwulan-ini") {
        year = Number(document.getElementById("filter-tahun").value);
        if (!Number.isInteger(year) || year < 1900 || year > 2100) return null;
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(year, quarter * 3, 1);
        end = new Date(year, quarter * 3 + 3, 0);
    } else if (period === "tahun-ini" || period === "tahun-spesifik") {
        year = Number(document.getElementById("filter-tahun").value);
        if (!Number.isInteger(year) || year < 1900 || year > 2100) return null;
        start = new Date(year, 0, 1);
        end = new Date(year, 11, 31);
    } else if (period === "bulan-spesifik") {
        const value = document.getElementById("filter-bulan").value;
        if (!/^\d{4}-\d{2}$/.test(value)) return null;
        const [selectedYear, selectedMonth] = value.split("-").map(Number);
        if (selectedMonth < 1 || selectedMonth > 12) return null;
        start = new Date(selectedYear, selectedMonth - 1, 1);
        end = new Date(selectedYear, selectedMonth, 0);
    } else if (period === "custom") {
        const startValue = document.getElementById("filter-tanggal-mulai").value;
        const endValue = document.getElementById("filter-tanggal-akhir").value;
        if (!startValue || !endValue || startValue > endValue) return null;
        return { startDate: startValue, endDate: endValue };
    } else {
        return null;
    }

    return {
        startDate: formatDateInput(start),
        endDate: formatDateInput(end)
    };
}

async function handleFilterLaporan(event) {
    if (event) event.preventDefault();
    const range = getSelectedReportRange();
    if (!range) {
        showToast("Pilih periode laporan yang valid.");
        return;
    }
    await loadReport(range.startDate, range.endDate);
}

async function loadReport(startDate, endDate) {
    if (!startDate || !endDate) {
        const range = getSelectedReportRange();
        if (!range) {
            showToast("Pilih periode laporan yang valid.");
            return;
        }
        startDate = range.startDate;
        endDate = range.endDate;
    }

    const requestId = ++reportRequestId;
    await Promise.all([
        loadKeuanganData(startDate, endDate, requestId),
        renderChartLabaRugi(startDate, endDate, requestId)
    ]);

    const {
        data,
        error
    } = await dbClient

        .from("produk")

        .select("produk_id, kode_produk, nama_produk, kategori, stok, harga_beli")

        .order("nama_produk");


    if (error) {

        console.error(error);

        document.getElementById(
            "laporan-table"
        ).innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        Gagal memuat laporan: ${escapeHTML(error.message)}
                    </div>
                </td>
            </tr>
        `;

        return;

    }

    const tbody =
        document.getElementById(
            "laporan-table"
        );


    if (!data || data.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        Belum ada data persediaan.
                    </div>
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        data.map(
            (item, index) => `

                <tr>

                    <td>
                        ${index + 1}
                    </td>

                    <td>
                        ${escapeHTML(
                            item.kode_produk
                        )}
                    </td>

                    <td>
                        <strong>
                            ${escapeHTML(
                                item.nama_produk
                            )}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(
                            item.kategori
                        )}
                    </td>

                    <td>
                        ${item.stok}
                    </td>

                    <td>
                        ${rupiah(
                            item.harga_beli
                        )}
                    </td>

                    <td>
                        <strong>
                            ${rupiah(
                                Number(item.stok) * Number(item.harga_beli)
                            )}
                        </strong>
                    </td>

                </tr>

            `
        ).join("");

}

async function loadKeuanganData(startDate, endDate, requestId) {
    const [penjualanResult, pembelianResult, returResult] = await Promise.all([
        fetchReportRows(() => dbClient.from("transaksi")
            .select("total")
            .eq("tipe_transaksi", "KELUAR")
            .gte("tanggal", startDate)
            .lte("tanggal", endDate)
            .order("tanggal")
            .order("transaksi_id")),
        fetchReportRows(() => dbClient.from("transaksi")
            .select("total")
            .eq("tipe_transaksi", "MASUK")
            .gte("tanggal", startDate)
            .lte("tanggal", endDate)
            .order("tanggal")
            .order("transaksi_id")),
        fetchReportRows(() => dbClient.from("view_riwayat_retur")
            .select("total")
            .eq("tipe_retur", "RETUR_JUAL")
            .gte("tanggal", startDate)
            .lte("tanggal", endDate)
            .order("tanggal"))
    ]);

    const queryErrors = [
        penjualanResult.error,
        pembelianResult.error,
        returResult.error
    ].filter(Boolean);

    if (requestId !== reportRequestId) return;
    if (queryErrors.length > 0) {
        queryErrors.forEach(error => console.error("Gagal memuat data keuangan:", error));
        showToast(`Gagal memuat data keuangan: ${queryErrors.map(error => error.message).join("; ")}`);
        return;
    }

    const totalPenjualan = (penjualanResult.data || [])
        .reduce((total, transaksi) => total + (Number(transaksi.total) || 0), 0);
    const totalReturJual = (returResult.data || [])
        .reduce((total, retur) => total + (Number(retur.total) || 0), 0);
    const totalPemasukan = totalPenjualan - totalReturJual;
    const totalPengeluaran = (pembelianResult.data || [])
        .reduce((total, transaksi) => total + (Number(transaksi.total) || 0), 0);

    document.getElementById("keu-pemasukan").textContent = rupiah(totalPemasukan);
    document.getElementById("keu-pengeluaran").textContent = rupiah(totalPengeluaran);
    document.getElementById("keu-laba").textContent = rupiah(totalPemasukan - totalPengeluaran);
}

async function renderChartLabaRugi(startDate, endDate, requestId) {
    chartLabaRugi?.destroy();
    chartLabaRugi = null;
    const canvas = document.getElementById("chart-laba-rugi");
    if (!window.Chart) {
        console.error("Chart.js tidak termuat. Periksa koneksi internet.");
        showToast("Grafik tidak dapat dimuat karena Chart.js tidak tersedia.");
        return;
    }

    const { data, error } = await fetchReportRows(() => dbClient
        .from("transaksi")
        .select("tanggal, total, tipe_transaksi")
        .gte("tanggal", startDate)
        .lte("tanggal", endDate)
        .order("tanggal")
        .order("transaksi_id"));

    if (requestId !== reportRequestId) return;
    if (error) {
        console.error("Gagal memuat data grafik laba rugi:", error);
        showToast(`Gagal memuat grafik: ${error.message}`);
        return;
    }

    const start = dateFromInput(startDate);
    const end = dateFromInput(endDate);
    const dayCount = Math.floor((end - start) / 86400000) + 1;
    const groupByDay = dayCount <= 62;
    const buckets = new Map();
    const labels = [];
    const keys = [];

    if (groupByDay) {
        const cursor = new Date(start);
        while (cursor <= end) {
            const key = formatDateInput(cursor);
            keys.push(key);
            labels.push(cursor.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }));
            buckets.set(key, { pemasukan: 0, pengeluaran: 0 });
            cursor.setDate(cursor.getDate() + 1);
        }
    } else {
        const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
        const lastMonth = new Date(end.getFullYear(), end.getMonth(), 1);
        while (cursor <= lastMonth) {
            const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
            keys.push(key);
            labels.push(cursor.toLocaleDateString("id-ID", { month: "short", year: "numeric" }));
            buckets.set(key, { pemasukan: 0, pengeluaran: 0 });
            cursor.setMonth(cursor.getMonth() + 1);
        }
    }

    (data || []).forEach(transaction => {
        const date = dateFromInput(transaction.tanggal);
        const key = groupByDay
            ? transaction.tanggal
            : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        const bucket = buckets.get(key);
        if (!bucket) return;
        const amount = Number(transaction.total) || 0;
        if (transaction.tipe_transaksi === "KELUAR") bucket.pemasukan += amount;
        if (transaction.tipe_transaksi === "MASUK") bucket.pengeluaran += amount;
    });

    chartLabaRugi = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Pemasukan",
                    data: keys.map(key => buckets.get(key).pemasukan),
                    backgroundColor: "rgba(169, 201, 180, 0.85)",
                    borderColor: "#6f9e7b",
                    borderWidth: 1
                },
                {
                    label: "Pengeluaran",
                    data: keys.map(key => buckets.get(key).pengeluaran),
                    backgroundColor: "rgba(233, 120, 142, 0.72)",
                    borderColor: "#b84e68",
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            plugins: {
                legend: { position: "bottom" },
                tooltip: {
                    callbacks: {
                        label: context => `${context.dataset.label}: ${rupiah(context.raw)}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: value => rupiah(value) }
                }
            }
        }
    });
    updateChartTheme();
}

async function handlePrintLaporan() {
    const range = getSelectedReportRange();
    if (!range) {
        showToast("Pilih periode laporan yang valid.");
        return;
    }

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
        showToast("Izinkan pop-up untuk mencetak laporan.");
        return;
    }

    const [salesResult, purchasesResult, returResult] = await Promise.all([
        fetchReportRows(() => dbClient
            .from("transaksi")
            .select("nomor_transaksi, tanggal, total, nama_pelanggan")
            .eq("tipe_transaksi", "KELUAR")
            .gte("tanggal", range.startDate)
            .lte("tanggal", range.endDate)
            .order("tanggal")
            .order("transaksi_id")),
        fetchReportRows(() => dbClient
            .from("transaksi")
            .select("nomor_transaksi, tanggal, total, supplier(nama_supplier)")
            .eq("tipe_transaksi", "MASUK")
            .gte("tanggal", range.startDate)
            .lte("tanggal", range.endDate)
            .order("tanggal")
            .order("transaksi_id")),
        fetchReportRows(() => dbClient
            .from("view_riwayat_retur")
            .select("tanggal, total")
            .eq("tipe_retur", "RETUR_JUAL")
            .gte("tanggal", range.startDate)
            .lte("tanggal", range.endDate)
            .order("tanggal"))
    ]);

    const queryError = salesResult.error || purchasesResult.error || returResult.error;
    if (queryError) {
        console.error("Gagal menyiapkan cetak laporan:", queryError);
        printWindow.close();
        showToast(`Gagal memuat laporan untuk dicetak: ${queryError.message}`);
        return;
    }

    const returns = returResult.data || [];
    const sales = salesResult.data || [];
    const purchases = purchasesResult.data || [];
    const sumTotal = rows => rows.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
    const totalSales = sumTotal(sales);
    const totalReturns = sumTotal(returns);
    const totalIncome = totalSales - totalReturns;
    const totalExpense = sumTotal(purchases);
    const printRupiah = value => rupiah(value).replace(/[\u00a0\u202f]/g, " ");
    const printedAt = new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    }).format(new Date());
    const salesRows = sales.length
        ? sales.map(item => {
            const customer = String(item.nama_pelanggan || "").trim() || "-";
            return `
                <tr>
                    <td>${formatDate(item.tanggal)}</td>
                    <td>${escapeHTML(customer)}</td>
                    <td>${escapeHTML(item.nomor_transaksi || "-")}</td>
                    <td class="amount">${printRupiah(item.total)}</td>
                </tr>
            `;
        }).join("")
        : `<tr><td colspan="4" class="empty">Tidak ada transaksi pada periode ini.</td></tr>`;
    const purchaseRows = purchases.length
        ? purchases.map(item => {
            const supplier = Array.isArray(item.supplier) ? item.supplier[0] : item.supplier;
            const supplierName = String(supplier?.nama_supplier || "").trim() || "-";
            return `
                <tr>
                    <td>${formatDate(item.tanggal)}</td>
                    <td>${escapeHTML(supplierName)}</td>
                    <td>${escapeHTML(item.nomor_transaksi || "-")}</td>
                    <td class="amount">${printRupiah(item.total)}</td>
                </tr>
            `;
        }).join("")
        : `<tr><td colspan="4" class="empty">Tidak ada transaksi pada periode ini.</td></tr>`;
    const returnRows = returns.length
        ? returns.map(item => `
            <tr>
                <td>${formatDate(item.tanggal)}</td>
                <td>Retur penjualan</td>
                <td class="amount">-${printRupiah(item.total)}</td>
            </tr>
        `).join("")
        : "";

    const printStyles = `
        * { box-sizing: border-box; }
        @page { size: A4; margin: 15mm; }
        html, body { min-height: 100%; margin: 0; background: #fff; }
        body {
            padding: 0 0 18mm;
            color: #222;
            font: 14px "Times New Roman", Times, serif;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }
        .report-header {
            margin-bottom: 22px;
            padding-bottom: 14px;
            border-bottom: 2px solid #2c4a3b;
            text-align: center;
        }
        h1 { margin: 0 0 6px; color: #2c4a3b; font-size: 24px; font-weight: 700; letter-spacing: 0.4px; }
        .subtitle, .period { margin: 4px 0; }
        .subtitle { color: #2c4a3b; }
        .period { color: #333; }
        h2 { margin: 22px 0 8px; font-size: 15px; break-after: avoid-page; }
        table { width: 100%; margin-bottom: 30px; border-collapse: collapse; }
        .sales-table, .purchases-table { table-layout: fixed; }
        .sales-table col:nth-child(1), .purchases-table col:nth-child(1) { width: 16%; }
        .sales-table col:nth-child(2), .purchases-table col:nth-child(2) { width: 34%; }
        .sales-table col:nth-child(3), .purchases-table col:nth-child(3) { width: 30%; }
        .sales-table col:nth-child(4), .purchases-table col:nth-child(4) { width: 20%; }
        th, td {
            padding: 8px 12px;
            border: 0;
            border-bottom: 1px solid #ddd;
            text-align: left;
        }
        thead th { background: #eef2f6; font-weight: 700; }
        tfoot th, tfoot td { border-top: 1px solid #999; font-weight: 700; }
        .amount { text-align: right; white-space: nowrap; }
        .total-label { text-align: left; white-space: nowrap; }
        .total-amount { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .empty { color: #666; text-align: center; }
        .summary {
            margin-top: 28px;
            padding: 4px 12px;
            border-left: 4px solid #2c4a3b;
            background: #f8fafc;
            break-inside: avoid;
        }
        .summary h2 { margin: 10px 0 6px; }
        .summary table { margin-bottom: 0; background: transparent; }
        .summary th, .summary td { background: transparent; }
        .summary tr:last-child th, .summary tr:last-child td { border-bottom: 0; }
        .profit-row th, .profit-row td {
            border-top: 2px solid #2c4a3b;
            font-size: 20px;
            font-weight: 700;
        }
        .report-footer {
            position: fixed;
            right: 0;
            bottom: 0;
            width: 100%;
            color: #666;
            font-size: 10px;
            text-align: right;
        }
        thead { display: table-header-group; }
        @media print {
            tr { break-inside: avoid; }
        }
    `;

    printWindow.document.open();
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Laporan Laba Rugi GlowStock</title>
            <style>${printStyles}</style>
        </head>
        <body>
            <header class="report-header">
                <h1>LAPORAN LABA RUGI</h1>
                <p class="subtitle">GlowStock - Sistem Persediaan Kosmetik</p>
                <p class="period">Periode: ${formatDate(range.startDate)} s/d ${formatDate(range.endDate)}</p>
            </header>
            <section>
                <h2>PEMASUKAN (TRANSAKSI KELUAR)</h2>
                <table class="sales-table">
                    <colgroup><col><col><col><col></colgroup>
                    <thead><tr><th>Tanggal</th><th>Pelanggan</th><th>No. Transaksi</th><th class="amount">Jumlah</th></tr></thead>
                    <tbody>${salesRows}</tbody>
                    <tfoot>
                        <tr class="total-row">
                            <th class="total-label" colspan="3">Total Pemasukan</th>
                            <td class="total-amount">${printRupiah(totalSales)}</td>
                        </tr>
                    </tfoot>
                </table>
            </section>
            ${returnRows ? `
                <section>
                    <h2>PENGURANG PEMASUKAN (RETUR PENJUALAN)</h2>
                    <table>
                        <thead><tr><th>Tanggal</th><th>Keterangan</th><th class="amount">Jumlah</th></tr></thead>
                        <tbody>${returnRows}</tbody>
                        <tfoot>
                            <tr class="total-row">
                                <th class="total-label" colspan="2">Total Retur</th>
                                <td class="total-amount">-${printRupiah(totalReturns)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </section>
            ` : ""}
            <section>
                <h2>PENGELUARAN (TRANSAKSI MASUK)</h2>
                <table class="purchases-table">
                    <colgroup><col><col><col><col></colgroup>
                    <thead><tr><th>Tanggal</th><th>Supplier</th><th>No. Transaksi</th><th class="amount">Jumlah</th></tr></thead>
                    <tbody>${purchaseRows}</tbody>
                    <tfoot>
                        <tr class="total-row">
                            <th class="total-label" colspan="3">Total Pengeluaran</th>
                            <td class="total-amount">${printRupiah(totalExpense)}</td>
                        </tr>
                    </tfoot>
                </table>
            </section>
            <section class="summary">
                <h2>RINGKASAN LABA RUGI</h2>
                <table>
                    <tbody>
                        <tr><th>Total Pemasukan Bersih</th><td class="amount">${printRupiah(totalIncome)}</td></tr>
                        <tr><th>Total Pengeluaran</th><td class="amount">${printRupiah(totalExpense)}</td></tr>
                        <tr class="profit-row"><th>LABA KOTOR</th><td class="amount">${printRupiah(totalIncome - totalExpense)}</td></tr>
                    </tbody>
                </table>
            </section>
            <footer class="report-footer">Dicetak pada: ${printedAt}</footer>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.setTimeout(() => printWindow.print(), 350);
}


// =====================================================
// UTILITY
// =====================================================

function formatDate(date) {

    if (!date) return "-";


    return new Date(
        date + "T00:00:00"
    ).toLocaleDateString(
        "id-ID",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


function escapeHTML(value) {

    if (value === null || value === undefined) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}

// =====================================================
// RETUR
// =====================================================

let kriteriaRetur = [];
let returContext = null;
let returTransaksiTertuju = "";
let returSupplierTransactions = [];
let returSupplierContext = null;

function initReturEvents() {
    document.getElementById("retur-pilih-transaksi")?.addEventListener("change", handleReturTransaksiChange);
    document.getElementById("retur-kriteria")?.addEventListener("change", handleKriteriaChange);
    document.getElementById("btn-simpan-retur")?.addEventListener("click", prosesSimpanRetur);
    document.getElementById("retur-supplier-form")?.addEventListener("submit", simpanReturSupplier);
    document.getElementById("retur-supplier-transaksi")?.addEventListener("change", handleReturSupplierTransactionChange);
    document.getElementById("retur-supplier-items")?.addEventListener("input", event => {
        if (event.target.classList.contains("retur-supplier-quantity")) {
            updateReturSupplierTotal();
        }
    });
    loadReturSupplierTransactions();
    loadReturData();
}

function transactionAgeInDays(transactionDate) {
    const date = new Date(`${transactionDate}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return null;

    const today = new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.floor((todayUtc - date.getTime()) / 86400000);
}

async function loadReturSupplierTransactions() {
    const select = document.getElementById("retur-supplier-transaksi");
    if (!select) return;

    const selectedId = select.value;
    const { data, error } = await dbClient
        .from("transaksi")
        .select("transaksi_id, nomor_transaksi, tanggal, supplier(nama_supplier)")
        .eq("tipe_transaksi", "MASUK")
        .order("tanggal", { ascending: false });

    if (error) {
        console.error("Gagal memuat transaksi masuk untuk retur supplier:", error);
        showToast(`Gagal memuat nota transaksi masuk: ${error.message}`);
        return;
    }

    returSupplierTransactions = (data || []).filter(transaction => {
        const ageInDays = transactionAgeInDays(transaction.tanggal);
        return ageInDays !== null && ageInDays >= 0 && ageInDays <= 2;
    });

    select.innerHTML = `<option value="">Pilih Transaksi Masuk</option>` + returSupplierTransactions
        .map(transaction => {
            const supplier = Array.isArray(transaction.supplier)
                ? transaction.supplier[0]
                : transaction.supplier;
            const supplierName = supplier?.nama_supplier ? ` - ${supplier.nama_supplier}` : "";
            return `<option value="${transaction.transaksi_id}">${escapeHTML(transaction.nomor_transaksi)}${escapeHTML(supplierName)} - ${formatDate(transaction.tanggal)}</option>`;
        })
        .join("");

    if (returSupplierTransactions.some(transaction => String(transaction.transaksi_id) === selectedId)) {
        select.value = selectedId;
        await handleReturSupplierTransactionChange();
    } else {
        select.value = "";
        document.getElementById("retur-supplier-items").innerHTML = "";
        returSupplierContext = null;
        updateReturSupplierTotal();
    }
}

function getReturSupplierSelectedItems() {
    return [...document.querySelectorAll("#retur-supplier-items .retur-supplier-quantity")]
        .map(input => {
            const productItem = returSupplierContext?.items.find(
                item => item.detail_id === Number(input.dataset.detailId)
            );
            const inputPrice = Number(input.dataset.harga);
            const harga = Number.isFinite(inputPrice)
                ? inputPrice
                : Number(productItem?.harga) || 0;

            return {
                detail_id: Number(input.dataset.detailId),
                produk_id: Number(input.dataset.produkId),
                jumlah: Number(input.value) || 0,
                harga: Math.max(0, harga)
            };
        })
        .filter(item => item.jumlah > 0);
}

function updateReturSupplierTotal() {
    const total = getReturSupplierSelectedItems()
        .reduce((sum, item) => sum + item.jumlah * item.harga, 0);
    const totalElement = document.getElementById("retur-supplier-total");
    if (totalElement) totalElement.textContent = rupiah(total);
}

async function handleReturSupplierTransactionChange() {
    const select = document.getElementById("retur-supplier-transaksi");
    const container = document.getElementById("retur-supplier-items");
    const transaksiId = Number(select.value);
    container.innerHTML = "";
    returSupplierContext = null;
    updateReturSupplierTotal();

    if (!transaksiId) return;

    const transaction = returSupplierTransactions.find(
        item => Number(item.transaksi_id) === transaksiId
    );
    if (!transaction) {
        showToast("Nota transaksi masuk tidak tersedia untuk retur.");
        return;
    }

    const { data: details, error: detailsError } = await dbClient
        .from("detail_transaksi")
        .select("detail_id, produk_id, jumlah, harga, produk(nama_produk, kode_produk)")
        .eq("transaksi_id", transaksiId);

    if (detailsError) {
        console.error("Gagal memuat detail nota untuk retur supplier:", detailsError);
        showToast(`Gagal memuat produk dari nota: ${detailsError.message}`);
        return;
    }

    const { data: previousReturns, error: headersError } = await dbClient
        .from("retur_supplier")
        .select("retur_supplier_id")
        .eq("transaksi_id", transaksiId);

    if (headersError) {
        console.error("Gagal memeriksa retur supplier sebelumnya:", headersError);
        showToast(`Gagal memeriksa retur sebelumnya: ${headersError.message}`);
        return;
    }

    const returnedByProduct = {};
    const previousReturnIds = (previousReturns || []).map(item => item.retur_supplier_id);
    if (previousReturnIds.length > 0) {
        const { data: previousDetails, error: previousDetailsError } = await dbClient
            .from("detail_retur_supplier")
            .select("produk_id, jumlah")
            .in("retur_supplier_id", previousReturnIds);

        if (previousDetailsError) {
            console.error("Gagal memeriksa rincian retur supplier sebelumnya:", previousDetailsError);
            showToast(`Gagal memeriksa rincian retur sebelumnya: ${previousDetailsError.message}`);
            return;
        }

        (previousDetails || []).forEach(item => {
            returnedByProduct[item.produk_id] =
                (returnedByProduct[item.produk_id] || 0) + Number(item.jumlah);
        });
    }

    const remainingPreviousReturns = { ...returnedByProduct };
    const items = (details || []).map(detail => {
        const product = Array.isArray(detail.produk) ? detail.produk[0] : detail.produk;
        const produkId = Number(detail.produk_id);
        const quantity = Number(detail.jumlah);
        const previouslyReturned = Math.min(
            quantity,
            remainingPreviousReturns[produkId] || 0
        );
        remainingPreviousReturns[produkId] = Math.max(
            0,
            (remainingPreviousReturns[produkId] || 0) - previouslyReturned
        );

        return {
            detail_id: Number(detail.detail_id),
            produk_id: produkId,
            nama_produk: product?.nama_produk || "Produk tidak diketahui",
            kode_produk: product?.kode_produk || "",
            jumlah_asli: quantity,
            sudah_diretur: previouslyReturned,
            harga: Number(detail.harga) || 0
        };
    });

    returSupplierContext = { transaction, items };
    const availableItems = items.filter(item => item.jumlah_asli > item.sudah_diretur);
    if (availableItems.length === 0) {
        container.innerHTML = `<div class="empty-state">Semua produk pada nota ini sudah diretur.</div>`;
        return;
    }

    container.innerHTML = `
        <div class="builder-title"><h4>Produk dari Nota</h4></div>
        ${availableItems.map(item => {
            const remaining = item.jumlah_asli - item.sudah_diretur;
            return `
                <div class="transaction-item">
                    <div>
                        <label>Produk</label>
                        <input type="text" readonly value="${escapeHTML(item.nama_produk)}${item.kode_produk ? ` (${escapeHTML(item.kode_produk)})` : ""}">
                        <small>Jumlah beli asli: ${item.jumlah_asli}; harga beli: ${rupiah(item.harga)}; sisa dapat diretur: ${remaining}</small>
                    </div>
                    <div>
                        <label for="retur-supplier-jumlah-${item.detail_id}">Jumlah retur</label>
                        <input type="number" id="retur-supplier-jumlah-${item.detail_id}" class="retur-supplier-quantity" min="0" max="${remaining}" step="1" value="0" data-detail-id="${item.detail_id}" data-produk-id="${item.produk_id}" data-harga="${item.harga}">
                    </div>
                </div>
            `;
        }).join("")}
    `;

    updateReturSupplierTotal();
}

async function simpanReturSupplier(event) {
    event.preventDefault();

    const transaksiId = Number(document.getElementById("retur-supplier-transaksi").value);
    const keterangan = document.getElementById("retur-supplier-alasan").value.trim();
    const submitButton = document.getElementById("btn-simpan-retur-supplier");
    const ageInDays = returSupplierContext
        ? transactionAgeInDays(returSupplierContext.transaction.tanggal)
        : null;

    if (!transaksiId || !returSupplierContext ||
        Number(returSupplierContext.transaction.transaksi_id) !== transaksiId) {
        showToast("Pilih nota transaksi masuk terlebih dahulu.");
        return;
    }
    if (ageInDays === null || ageInDays < 0 || ageInDays > 2) {
        showToast("Retur ke supplier hanya dapat diproses maksimal 2 hari dari tanggal pembelian.");
        return;
    }

    const items = getReturSupplierSelectedItems();
    const grandTotal = items.reduce((sum, item) => sum + item.jumlah * item.harga, 0);

    if (items.length === 0) {
        showToast("Masukkan jumlah retur untuk minimal satu produk.");
        return;
    }
    if (items.some(item => !Number.isInteger(item.jumlah) || item.jumlah <= 0)) {
        showToast("Jumlah retur harus berupa bilangan bulat lebih besar dari nol.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Memproses...";
    const stockChanges = [];
    let returSupplierId = null;

    try {
        const { data: currentTransaction, error: transactionError } = await dbClient
            .from("transaksi")
            .select("tipe_transaksi, tanggal")
            .eq("transaksi_id", transaksiId)
            .single();

        if (transactionError) throw transactionError;
        const currentAgeInDays = transactionAgeInDays(currentTransaction.tanggal);
        if (currentTransaction.tipe_transaksi !== "MASUK" ||
            currentAgeInDays === null || currentAgeInDays < 0 || currentAgeInDays > 2) {
            throw new Error("Nota bukan transaksi masuk yang masih memenuhi batas retur 2 hari.");
        }

        const { data: currentReturnHeaders, error: currentHeadersError } = await dbClient
            .from("retur_supplier")
            .select("retur_supplier_id")
            .eq("transaksi_id", transaksiId);

        if (currentHeadersError) throw currentHeadersError;
        const currentReturnIds = (currentReturnHeaders || []).map(item => item.retur_supplier_id);
        const returnedByProduct = {};
        if (currentReturnIds.length > 0) {
            const { data: currentReturnDetails, error: currentDetailsError } = await dbClient
                .from("detail_retur_supplier")
                .select("produk_id, jumlah")
                .in("retur_supplier_id", currentReturnIds);

            if (currentDetailsError) throw currentDetailsError;
            (currentReturnDetails || []).forEach(item => {
                returnedByProduct[item.produk_id] =
                    (returnedByProduct[item.produk_id] || 0) + Number(item.jumlah);
            });
        }

        const originalQuantityByProduct = {};
        returSupplierContext.items.forEach(sourceItem => {
            originalQuantityByProduct[sourceItem.produk_id] =
                (originalQuantityByProduct[sourceItem.produk_id] || 0) + sourceItem.jumlah_asli;
        });
        const selectedQuantityByProduct = {};
        items.forEach(item => {
            selectedQuantityByProduct[item.produk_id] =
                (selectedQuantityByProduct[item.produk_id] || 0) + item.jumlah;
        });

        for (const [produkId, jumlahDiminta] of Object.entries(selectedQuantityByProduct)) {
            const remaining =
                (originalQuantityByProduct[produkId] || 0) - (returnedByProduct[produkId] || 0);
            if (jumlahDiminta > remaining) {
                throw new Error("Jumlah retur melebihi sisa jumlah pada nota.");
            }
        }

        for (const item of items) {
            const { data: product, error: productError } = await dbClient
                .from("produk")
                .select("stok")
                .eq("produk_id", item.produk_id)
                .single();

            if (productError) throw productError;
            const stokLama = Number(product.stok);
            if (item.jumlah > stokLama) {
                throw new Error(`Stok ${returSupplierContext.items.find(
                    productItem => productItem.produk_id === item.produk_id
                )?.nama_produk || "produk"} tidak mencukupi.`);
            }

            const stokBaru = stokLama - item.jumlah;
            const { data: updatedProduct, error: updateError } = await dbClient
                .from("produk")
                .update({ stok: stokBaru })
                .eq("produk_id", item.produk_id)
                .eq("stok", product.stok)
                .select("produk_id")
                .maybeSingle();

            if (updateError) throw updateError;
            if (!updatedProduct) {
                throw new Error("Stok berubah saat retur diproses. Muat ulang data dan coba lagi.");
            }
            stockChanges.push({ produk_id: item.produk_id, stok_lama: stokLama, stok_baru: stokBaru });
        }

        const { data: header, error: headerError } = await dbClient
            .from("retur_supplier")
            .insert({
                transaksi_id: transaksiId,
                keterangan: keterangan || null,
                total_retur: grandTotal
            })
            .select("retur_supplier_id")
            .single();

        if (headerError) throw headerError;
        returSupplierId = header.retur_supplier_id;

        const detailRows = items.map(item => ({
            retur_supplier_id: returSupplierId,
            produk_id: item.produk_id,
            jumlah: Number(item.jumlah),
            harga: Number(item.harga)
        }));
        const { error: detailsError } = await dbClient
            .from("detail_retur_supplier")
            .insert(detailRows);

        if (detailsError) throw detailsError;

        document.getElementById("retur-supplier-form").reset();
        document.getElementById("retur-supplier-items").innerHTML = "";
        returSupplierContext = null;
        updateReturSupplierTotal();
        await Promise.all([
            loadProducts(),
            loadDashboard(),
            loadTransactions(),
            loadReturData(),
            loadRiwayatReturSupplier(),
            loadReturSupplierTransactions()
        ]);
        showToast("Retur ke supplier berhasil disimpan.");
    } catch (error) {
        console.error("Gagal menyimpan retur supplier:", error);
        const rollbackErrors = [];

        if (returSupplierId !== null) {
            try {
                const { error: deleteDetailsError } = await dbClient
                    .from("detail_retur_supplier")
                    .delete()
                    .eq("retur_supplier_id", returSupplierId);
                if (deleteDetailsError) rollbackErrors.push(deleteDetailsError.message);

                const { error: deleteHeaderError } = await dbClient
                    .from("retur_supplier")
                    .delete()
                    .eq("retur_supplier_id", returSupplierId);
                if (deleteHeaderError) rollbackErrors.push(deleteHeaderError.message);
            } catch (cleanupError) {
                rollbackErrors.push(cleanupError.message || "Gagal menghapus data retur.");
            }
        }

        for (const change of stockChanges.reverse()) {
            try {
                const { data: restoredProduct, error: restoreError } = await dbClient
                    .from("produk")
                    .update({ stok: change.stok_lama })
                    .eq("produk_id", change.produk_id)
                    .eq("stok", change.stok_baru)
                    .select("produk_id")
                    .maybeSingle();
                if (restoreError) rollbackErrors.push(restoreError.message);
                else if (!restoredProduct) rollbackErrors.push(`Stok produk ${change.produk_id} berubah sehingga tidak dapat dipulihkan otomatis.`);
            } catch (restoreError) {
                rollbackErrors.push(restoreError.message || "Gagal memulihkan stok.");
            }
        }

        const rollbackMessage = rollbackErrors.length
            ? ` Pemulihan data perlu diperiksa: ${rollbackErrors.join("; ")}`
            : "";
        showToast(`Gagal menyimpan retur supplier: ${error.message || "Terjadi kesalahan."}${rollbackMessage}`);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Simpan Retur Supplier";
    }
}

async function fetchKriteriaRetur(tipeRetur = null) {
    const select = document.getElementById("retur-kriteria");
    const { data, error } = await dbClient
        .from("kriteria_retur")
        .select("*")
        .order("tipe_retur")
        .order("kode");

    if (error) {
        console.error("Gagal memuat kriteria retur:", error);
        showToast(`Gagal memuat kriteria retur: ${error.message}`);
        return false;
    }

    kriteriaRetur = data || [];
    const tersedia = tipeRetur
        ? kriteriaRetur.filter(kriteria => kriteria.tipe_retur === tipeRetur)
        : kriteriaRetur;
    select.innerHTML = `<option value="">Pilih kriteria</option>` + tersedia
        .map(kriteria => `<option value="${kriteria.kriteria_id}">${escapeHTML(kriteria.nama)}</option>`)
        .join("");
    return true;
}

function handleKriteriaChange() {
    const kriteriaId = Number(document.getElementById("retur-kriteria").value);
    const kriteria = kriteriaRetur.find(k => k.kriteria_id === kriteriaId);
    document.getElementById("retur-keterangan-group").classList.toggle("hidden", !kriteria || !kriteria.butuh_keterangan);
}

async function loadReturForm() {
    const select = document.getElementById("retur-pilih-transaksi");
    const transaksiId = returTransaksiTertuju || select.value;
    await loadReturSupplierTransactions();
    const { data, error } = await dbClient
        .from("transaksi")
        .select("transaksi_id, nomor_transaksi, tanggal, nama_pelanggan")
        .eq("tipe_transaksi", "KELUAR")
        .order("tanggal", { ascending: false });

    if (error) {
        console.error("Gagal memuat transaksi untuk retur:", error);
        showToast(`Gagal memuat transaksi: ${error.message}`);
        return;
    }

    select.innerHTML = `<option value="">Pilih transaksi asal</option>` + (data || [])
        .map(trx => `<option value="${trx.transaksi_id}">${escapeHTML(trx.nomor_transaksi)} - ${escapeHTML(trx.nama_pelanggan || "Pelanggan Umum")} - ${formatDate(trx.tanggal)}</option>`)
        .join("");
    await fetchKriteriaRetur();

    if (transaksiId && (data || []).some(transaksi => String(transaksi.transaksi_id) === String(transaksiId))) {
        select.value = String(transaksiId);
        returTransaksiTertuju = "";
        await handleReturTransaksiChange();
    } else {
        returTransaksiTertuju = "";
        returContext = null;
        resetReturItems();
    }
}

function openKasirRetur(transaksiId) {
    returTransaksiTertuju = String(transaksiId);
    document.querySelector('.nav-item[data-page="retur"]')?.click();
}

async function handleReturTransaksiChange() {
    const transaksiId = Number(document.getElementById("retur-pilih-transaksi").value);
    const container = document.getElementById("retur-items");
    container.innerHTML = "";
    document.getElementById("retur-keterangan").value = "";
    document.getElementById("retur-keterangan-group").classList.add("hidden");
    returContext = null;

    if (!transaksiId) {
        await fetchKriteriaRetur();
        return;
    }

    const { data: transaksi, error: transaksiError } = await dbClient
        .from("transaksi")
        .select("transaksi_id, nomor_transaksi, tanggal, tipe_transaksi")
        .eq("transaksi_id", transaksiId)
        .single();

    if (transaksiError || !transaksi) {
        console.error("Gagal memuat transaksi asal:", transaksiError);
        showToast(`Gagal memuat transaksi: ${transaksiError?.message || "Transaksi tidak ditemukan."}`);
        return;
    }

    let details;
    try {
        const detailResponse = await fetch(
            `https://wnvwiffsfrxvjmxdkbaq.supabase.co/rest/v1/detail_transaksi?transaksi_id=eq.${transaksiId}&select=*,produk(nama_produk,kode_produk)`,
            {
                mode: "cors",
                headers: {
                    apikey: "sb_publishable_zt9G9KvAgsKbawg2WAf3_w_kfqeijzA",
                    Authorization: "Bearer sb_publishable_zt9G9KvAgsKbawg2WAf3_w_kfqeijzA"
                }
            }
        );

        if (!detailResponse.ok) {
            const errorBody = await detailResponse.json().catch(() => null);
            throw new Error(errorBody?.message || `HTTP ${detailResponse.status}`);
        }

        details = await detailResponse.json();
    } catch (detailError) {
        console.error("Gagal memuat detail transaksi:", detailError);
        showToast(`Gagal memuat produk transaksi: ${detailError.message}`);
        return;
    }

    const detailIds = (details || []).map(detail => detail.detail_id);
    const returTerpakai = {};
    if (detailIds.length > 0) {
        const { data: returData, error: returError } = await dbClient
            .from("detail_retur")
            .select("detail_transaksi_id, jumlah")
            .in("detail_transaksi_id", detailIds);

        if (returError) {
            console.error("Gagal memuat jumlah retur sebelumnya:", returError);
            showToast(`Gagal memeriksa retur sebelumnya: ${returError.message}`);
            return;
        }

        (returData || []).forEach(retur => {
            returTerpakai[retur.detail_transaksi_id] = (returTerpakai[retur.detail_transaksi_id] || 0) + Number(retur.jumlah);
        });
    }

    returContext = { transaksi, details: details || [], returTerpakai };
    const tipeRetur = transaksi.tipe_transaksi === "MASUK" ? "RETUR_BELI" : "RETUR_JUAL";
    await fetchKriteriaRetur(tipeRetur);

    (details || []).forEach(detail => {
        const produk = Array.isArray(detail.produk) ? detail.produk[0] : detail.produk;
        const sisa = Number(detail.jumlah) - (returTerpakai[detail.detail_id] || 0);
        if (sisa <= 0) return;

        const row = document.createElement("div");
        row.className = "transaction-item";
        row.innerHTML = `
            <div><label>Produk</label><input type="text" readonly value="${escapeHTML(produk?.nama_produk || "")}"></div>
            <div><label>Jumlah (max ${sisa})</label><input type="number" class="retur-jumlah" min="0" max="${sisa}" step="1" value="0" data-detail-id="${detail.detail_id}" data-produk-id="${detail.produk_id}" data-harga="${detail.harga}"></div>
            <div><label>Subtotal</label><input type="text" class="retur-subtotal" readonly value="Rp0"></div>
        `;
        container.appendChild(row);

        const quantityInput = row.querySelector(".retur-jumlah");
        quantityInput.addEventListener("input", () => {
            const jumlah = Math.min(
                Number(quantityInput.max),
                Math.max(0, Math.floor(Number(quantityInput.value) || 0))
            );
            quantityInput.value = jumlah;
            row.querySelector(".retur-subtotal").value =
                rupiah(jumlah * Number(quantityInput.dataset.harga || 0));
        });
    });

    if (container.childElementCount === 0) {
        showToast("Semua produk di transaksi ini sudah diretur.");
    }
}

function resetReturItems() {
    document.getElementById("retur-items").innerHTML = "";
    document.getElementById("retur-kriteria").innerHTML = `<option value="">Pilih kriteria</option>`;
    document.getElementById("retur-keterangan").value = "";
    document.getElementById("retur-keterangan-group").classList.add("hidden");
}

async function prosesSimpanRetur() {
    const transaksiId = Number(document.getElementById("retur-pilih-transaksi").value);
    const kriteriaId = Number(document.getElementById("retur-kriteria").value);
    const keterangan = document.getElementById("retur-keterangan").value.trim();

    if (!transaksiId || !returContext || !kriteriaId) {
        showToast("Pilih transaksi asal dan kriteria retur.");
        return;
    }

    const kriteria = kriteriaRetur.find(k => k.kriteria_id === kriteriaId);
    if (kriteria?.butuh_keterangan && !keterangan) {
        showToast("Keterangan wajib diisi.");
        return;
    }

    const items = [];
    document.querySelectorAll(".retur-jumlah").forEach(input => {
        const jumlah = Number(input.value) || 0;
        if (jumlah > 0) {
            items.push({
                detail_transaksi_id: Number(input.dataset.detailId),
                produk_id: Number(input.dataset.produkId),
                jumlah,
                harga: Number(input.dataset.harga)
            });
        }
    });

    if (items.length === 0) {
        showToast("Isi minimal satu produk.");
        return;
    }

    const bedaHari = transactionAgeInDays(returContext.transaksi.tanggal);
    if (bedaHari === null || bedaHari < 0 || bedaHari > 1) {
        showToast("Gagal: Retur pelanggan maksimal 1 hari dari tanggal transaksi.");
        return;
    }

    const tipeRetur = returContext.transaksi.tipe_transaksi === "MASUK" ? "RETUR_BELI" : "RETUR_JUAL";
    const submitButton = document.getElementById("btn-simpan-retur");
    submitButton.disabled = true;
    submitButton.textContent = "Memproses...";

    try {
        const { error } = await dbClient.rpc("proses_retur", {
            p_transaksi_id: transaksiId,
            p_tipe_retur: tipeRetur,
            p_kriteria_id: kriteriaId,
            p_keterangan: keterangan || null,
            p_items: items
        });

        if (error) {
            console.error("Gagal menyimpan retur:", error);
            showToast(error.message);
            return;
        }
        document.getElementById("retur-pilih-transaksi").value = "";
        document.getElementById("retur-pilih-transaksi").value = "";
        resetReturItems();
        returContext = null;
        await Promise.all([loadProducts(), loadTransactions(), loadDashboard(), loadReport()]);
        await loadReturForm();
        await loadReturData();
        showToast("Retur berhasil disimpan!");
    } catch (error) {
        console.error("Gagal menyimpan retur:", error);
        showToast(`Gagal menyimpan retur: ${error.message || "Terjadi kesalahan."}`);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Proses Retur";
    }
}

window.openKasirRetur = openKasirRetur;

async function loadReturData() {
    const { data, error } = await dbClient
        .from("view_riwayat_retur")
        .select("*")
        .order("tanggal", { ascending: false });

    if (error) {
        console.error("Gagal memuat riwayat retur:", error);
        showToast(`Gagal memuat riwayat retur: ${error.message}`);
        return;
    }

    const tbody = document.getElementById("retur-table");
    const totalSemuaRetur = (data || []).reduce((total, retur) => total + (Number(retur.total) || 0), 0);
    document.getElementById("retur-total").textContent = rupiah(totalSemuaRetur);

    if (!data || data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">Belum ada data retur.</div></td></tr>`;
        return;
    }

    tbody.innerHTML = data.map((r, index) => `
        <tr>
            <td>${index + 1}</td>
            <td><strong>${escapeHTML(r.nomor_retur)}</strong></td>
            <td>${formatDate(r.tanggal)}</td>
            <td><span class="badge ${r.tipe_retur === "RETUR_BELI" ? "badge-masuk" : "badge-keluar"}">${r.tipe_retur === "RETUR_BELI" ? "Retur Beli" : "Retur Jual"}</span></td>
            <td>${escapeHTML(r.kriteria_nama)}</td>
            <td>${escapeHTML(r.nomor_transaksi_asal)}</td>
            <td><strong>${rupiah(r.total)}</strong></td>
            <td><button type="button" class="action-btn delete-btn" onclick="hapusRetur(${Number(r.retur_id)})">🗑️</button></td>
        </tr>
    `).join("");
}

async function loadRiwayatReturSupplier() {
    const { data, error } = await dbClient
        .from("retur_supplier")
        .select("*, transaksi(nomor_transaksi, tanggal, supplier(nama_supplier)), detail_retur_supplier(produk(nama_produk), jumlah)")
        .order("tanggal", { ascending: false });

    if (error) {
        console.error("Gagal memuat riwayat retur supplier:", error);
        showToast(`Gagal memuat riwayat retur supplier: ${error.message}`);
        return;
    }

    const tbody = document.getElementById("retur-supplier-table");
    const rows = [];

    (data || []).forEach(retur => {
        const transaksi = Array.isArray(retur.transaksi)
            ? retur.transaksi[0]
            : retur.transaksi;
        const supplier = Array.isArray(transaksi?.supplier)
            ? transaksi.supplier[0]
            : transaksi?.supplier;
        const detailItems = retur.detail_retur_supplier || [];

        if (detailItems.length === 0) {
            rows.push({
                retur,
                transaksi,
                supplier,
                detail: null,
                showTotal: true
            });
            return;
        }

        detailItems.forEach((detail, detailIndex) => {
            rows.push({
                retur,
                transaksi,
                supplier,
                detail,
                showTotal: detailIndex === 0
            });
        });
    });

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">Belum ada riwayat retur ke supplier.</div></td></tr>`;
        return;
    }

    tbody.innerHTML = rows.map((row, index) => {
        const produk = Array.isArray(row.detail?.produk)
            ? row.detail.produk[0]
            : row.detail?.produk;
        const tanggal = row.retur.tanggal || row.transaksi?.tanggal;

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(formatDate(String(tanggal || "").slice(0, 10)))}</td>
                <td>${escapeHTML(row.transaksi?.nomor_transaksi || "-")}</td>
                <td>${escapeHTML(row.supplier?.nama_supplier || "-")}</td>
                <td>${escapeHTML(produk?.nama_produk || "-")}</td>
                <td>${row.detail ? Number(row.detail.jumlah) || 0 : "-"}</td>
                <td>${row.showTotal ? rupiah(Number(row.retur.total_retur) || 0) : ""}</td>
                <td>${escapeHTML(row.retur.keterangan || "-")}</td>
            </tr>
        `;
    }).join("");
}

window.hapusRetur = async function(returId) {
    if (!window.confirm("Yakin ingin menghapus retur ini? Stok akan dikembalikan.")) {
        return;
    }

    try {
        const { error } = await dbClient.rpc("hapus_retur", { p_retur_id: returId });
        if (error) {
            showToast(error.message);
            return;
        }

        await Promise.all([loadReturData(), loadProducts()]);
        showToast("Retur berhasil dihapus");
    } catch (error) {
        console.error("Gagal menghapus retur:", error);
        showToast(error.message);
    }
};
