// Kontrat Bilgileri
const contractAddress = "0x8f7D68a0f92c372e067b2D66C5ED571668D197a5";
const contractABI = [
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "num",
				"type": "uint256"
			}
		],
		"name": "store",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "retrieveAll",
		"outputs": [
			{
				"internalType": "uint256[]",
				"name": "",
				"type": "uint256[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

// Web3 Değişkenleri
let provider;
let signer;
let contract;

// Sayfa tamamen yüklendiğinde butonları ve kütüphaneyi bağla
window.addEventListener('load', () => {
    
    // 1. Ethers.js Kütüphane Kontrolü
    if (typeof ethers === 'undefined') {
        alert("KRİTİK HATA: Ethers.js kütüphanesi yüklenemedi! HTML dosyasındaki internet bağlantısını veya CDN linkini kontrol edin.");
        return;
    }

    // HTML Elementlerini Seç
    const connectWalletBtn = document.getElementById("connectWalletBtn");
    const walletStatus = document.getElementById("walletStatus");
    const numberInput = document.getElementById("numberInput");
    const storeBtn = document.getElementById("storeBtn");
    const storeStatus = document.getElementById("storeStatus");
    const retrieveBtn = document.getElementById("retrieveBtn");
    const allNumbersDisplay = document.getElementById("allNumbersDisplay");
    const getLengthBtn = document.getElementById("getLengthBtn");
    const lengthDisplay = document.getElementById("lengthDisplay");

    // Elementlerin yüklenip yüklenmediğini kontrol et (ID hatası koruması)
    if (!connectWalletBtn) {
        alert("HATA: HTML dosyasında 'connectWalletBtn' ID'li buton bulunamadı!");
        return;
    }

    // 2. MetaMask Bağlantı Fonksiyonu
    async function connectWallet() {
        // Tarayıcıda MetaMask var mı?
        if (typeof window.ethereum !== 'undefined') {
            try {
                walletStatus.innerText = "MetaMask bağlantısı isteniyor...";
                
                // Cüzdanları getir/iste
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                const walletAddress = accounts[0];
                
                // Ethers v5 Yapılandırması
                provider = new ethers.providers.Web3Provider(window.ethereum);
                signer = provider.getSigner();
                contract = new ethers.Contract(contractAddress, contractABI, signer);
                
                // Arayüzü Başarıyla Güncelle
                walletStatus.innerText = `Bağlı: ${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`;
                walletStatus.style.color = "#2ecc71";
                connectWalletBtn.innerText = "Cüzdan Bağlandı";
                connectWalletBtn.style.backgroundColor = "#2ecc71";
                
                console.log("MetaMask bağlantısı başarılı. Adres:", walletAddress);
            } catch (error) {
                console.error(error);
                walletStatus.innerText = "Bağlantı reddedildi.";
                alert("Cüzdan bağlantısı kullanıcı tarafından reddedildi veya bir hata oluştu: " + error.message);
            }
        } else {
            walletStatus.innerText = "MetaMask Bulunamadı!";
            alert("MetaMask eklentisi tarayıcınızda kurulu değil! Lütfen MetaMask yükleyin veya yerel bir sunucu (Live Server vb.) kullandığınızdan emin olun.");
        }
    }

    // 3. Veri Kaydetme Fonksiyonu
    async function storeNumber() {
        if (!contract) {
            alert("Lütfen önce cüzdanınızı bağlayın!");
            return;
        }
        
        const numValue = numberInput.value;
        if (numValue === "") {
            alert("Lütfen geçerli bir sayı girin.");
            return;
        }

        try {
            storeStatus.style.color = "#f39c12";
            storeStatus.innerText = "MetaMask onayı bekleniyor...";
            
            const tx = await contract.store(numValue);
            
            storeStatus.innerText = "İşlem blok zincirine gönderildi, onay bekleniyor...";
            await tx.wait();
            
            storeStatus.style.color = "#2ecc71";
            storeStatus.innerText = `Başarılı! ${numValue} sayısı eklendi.`;
            numberInput.value = ""; 
        } catch (error) {
            console.error(error);
            storeStatus.style.color = "#e74c3c";
            storeStatus.innerText = "İşlem başarısız veya yetkiniz yok.";
            alert("Yazma hatası: " + (error.data?.message || error.message));
        }
    }

    // 4. Tüm Sayıları Çekme Fonksiyonu
    async function retrieveAllNumbers() {
        if (!contract) return alert("Lütfen önce cüzdanınızı bağlayın!");
        try {
            allNumbersDisplay.innerText = "Veriler okunuyor...";
            const numbers = await contract.retrieveAll();
            const formattedNumbers = numbers.map(num => num.toString());
            
            allNumbersDisplay.innerText = formattedNumbers.length === 0 ? "Kontratta henüz veri yok." : `[ ${formattedNumbers.join(", ")} ]`;
        } catch (error) {
            console.error(error);
            allNumbersDisplay.innerText = "Okuma hatası.";
        }
    }

    // 5. Toplam Sayıyı Çekme Fonksiyonu
    async function getCount() {
        if (!contract) return alert("Lütfen önce cüzdanınızı bağlayın!");
        try {
            lengthDisplay.innerText = "...";
            const count = await contract.getCount();
            lengthDisplay.innerText = count.toString();
        } catch (error) {
            console.error(error);
            lengthDisplay.innerText = "Hata oluştu.";
        }
    }

    // Olay Dinleyicilerini Butonlara Ata
    connectWalletBtn.addEventListener("click", connectWallet);
    storeBtn.addEventListener("click", storeNumber);
    retrieveBtn.addEventListener("click", retrieveAllNumbers);
    getLengthBtn.addEventListener("click", getCount);

    console.log("DApp Sistemi başarıyla hazırlandı ve butonlar bağlandı.");
});