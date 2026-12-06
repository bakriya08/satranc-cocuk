"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Chess } from "chess.js";

interface MaceraBolumu {
  id: number;
  baslik: string;
  hikaye: string;
  ipucu: string;
  fen: string;
  dogruHamleFrom: string;
  dogruHamleTo: string;
  odulPuan: number;
  rozet: string;
}

const MACERALAR: MaceraBolumu[] = [
  {
    id: 1,
    baslik: "1. Bölüm: Kayıp Krallığın Kapısı (1 Hamlede Mat)",
    hikaye: "Cesur Vezir ve Kale, karanlık şatonun kapısına dayandı! Siyah Şah köşeye sıkıştı. Tek bir hamleyle şah-mat yaparak krallığın kapısını açabilir misin?",
    ipucu: "Kaleni en üst sıraya (8. yataya) çıkararak koridor matı yap!",
    fen: "6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1",
    dogruHamleFrom: "a1",
    dogruHamleTo: "a8",
    odulPuan: 100,
    rozet: "🏰 Kale Fatihi",
  },
  {
    id: 2,
    baslik: "2. Bölüm: Sihirli Atın Çatal Büyüsü",
    hikaye: "Ormanın derinliklerinde iki güçlü taş yan yana duruyor. Sihirli Atını öyle bir kareye zıplat ki hem Siyah Şah'a hem de Vezir'e aynı anda saldır!",
    ipucu: "Atını 'c7' karesine zıplatarak çatal atmayı dene!",
    fen: "r1bqk2r/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1",
    dogruHamleFrom: "f3",
    dogruHamleTo: "g5",
    odulPuan: 150,
    rozet: "🦄 Taktik Büyücüsü",
  },
  {
    id: 3,
    baslik: "3. Bölüm: Vezir ile Çoban Kapanı",
    hikaye: "Rakip şahın en zayıf noktası olan f7 karesi savunmasız kaldı! Filinin desteğini arkana al ve Vezirinle final vuruşunu yap.",
    ipucu: "Vezirini f7 karesine götürerek rakip piyonu al ve mat et!",
    fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
    dogruHamleFrom: "h5",
    dogruHamleTo: "f7",
    odulPuan: 200,
    rozet: "👑 Kraliyet Şampiyonu",
  },
  {
    id: 4,
    baslik: "4. Bölüm: Geçer Piyonun Terfi Yolculuğu",
    hikaye: "Küçük ama cesur piyon, tüm engelleri aştı ve 7. yataya kadar ulaştı! Son bir adım atarak Vezire dönüşüp savaşı bitirebilir.",
    ipucu: "Piyonunu e8 karesine sür ve Vezir çık!",
    fen: "8/4P1k1/8/8/8/8/6K1/8 w - - 0 1",
    dogruHamleFrom: "e7",
    dogruHamleTo: "e8",
    odulPuan: 250,
    rozet: "🌟 Efsane Kahraman",
  },
];

const dosyalar = ["a", "b", "c", "d", "e", "f", "g", "h"];

export default function SatrancMaceralariPage() {
  const [aktifBolumIndex, setAktifBolumIndex] = useState(0);
  const [oyun, setOyun] = useState<Chess | null>(null);
  const [fen, setFen] = useState(MACERALAR[0].fen);
  const [secilenKare, setSecilenKare] = useState<string | null>(null);
  const [imkanliKareler, setImkanliKareler] = useState<string[]>([]);
  const [durumMesaji, setDurumMesaji] = useState("Görevi tamamlamak için hamleni yap!");
  const [bolumTamamlandi, setBolumTamamlandi] = useState(false);
  const [toplamPuan, setToplamPuan] = useState(0);
  const [ipucuGoster, setIpucuGoster] = useState(false);

  const aktifMacera = MACERALAR[aktifBolumIndex];

  useEffect(() => {
    try {
      const kayitliPuan = localStorage.getItem("kulupBulmacaPuani");
      if (kayitliPuan) setToplamPuan(Number(kayitliPuan));
    } catch {}
    bolumuYukle(0);
  }, []);

  function bolumuYukle(index: number) {
    const secilen = MACERALAR[index];
    const yeniOyun = new Chess(secilen.fen);
    setOyun(yeniOyun);
    setFen(yeniOyun.fen());
    setSecilenKare(null);
    setImkanliKareler([]);
    setBolumTamamlandi(false);
    setIpucuGoster(false);
    setDurumMesaji("Doğru hamleyi bul ve macerayı tamamla! ⚔️");
  }

  function handleKareTikla(kareAdi: string) {
    if (!oyun || bolumTamamlandi) return;

    if (secilenKare === null) {
      const tas = oyun.get(kareAdi as any);
      if (tas && tas.color === "w") {
        setSecilenKare(kareAdi);
        const hamleler = oyun.moves({ square: kareAdi as any, verbose: true });
        setImkanliKareler(hamleler.map((h) => h.to));
      }
    } else {
      if (secilenKare === aktifMacera.dogruHamleFrom && kareAdi === aktifMacera.dogruHamleTo) {
        try {
          oyun.move({
            from: secilenKare,
            to: kareAdi,
            promotion: "q",
          });
          setFen(oyun.fen());
          setSecilenKare(null);
          setImkanliKareler([]);
          setBolumTamamlandi(true);

          const yeniPuan = toplamPuan + aktifMacera.odulPuan;
          setToplamPuan(yeniPuan);
          try {
            localStorage.setItem("kulupBulmacaPuani", String(yeniPuan));
          } catch {}

          setDurumMesaji(`🎉 Harika! Görevi başardın ve "${aktifMacera.rozet}" rozetiyle +${aktifMacera.odulPuan} puan kazandın!`);
        } catch {}
      } else {
        const tas = oyun.get(kareAdi as any);
        if (tas && tas.color === "w") {
          setSecilenKare(kareAdi);
          const hamleler = oyun.moves({ square: kareAdi as any, verbose: true });
          setImkanliKareler(hamleler.map((h) => h.to));
        } else {
          setDurumMesaji("❌ Bu hamle görevi çözmüyor, tekrar dene veya ipucuna bak!");
          setSecilenKare(null);
          setImkanliKareler([]);
        }
      }
    }
  }

  function sonrakiBolumeGec() {
    if (aktifBolumIndex < MACERALAR.length - 1) {
      const sonraki = aktifBolumIndex + 1;
      setAktifBolumIndex(sonraki);
      bolumuYukle(sonraki);
    } else {
      setAktifBolumIndex(0);
      bolumuYukle(0);
    }
  }

  function fenToBoard(fenStr: string) {
    const fenParca = fenStr.split(" ")[0];
    const satirlar = fenParca.split("/");
    return satirlar.map((satir) => {
      const sonuc: string[] = [];
      for (const karakter of satir) {
        if (!isNaN(Number(karakter))) {
          for (let i = 0; i < Number(karakter); i++) sonuc.push(".");
        } else {
          sonuc.push(karakter);
        }
      }
      return sonuc;
    });
  }

  function tasGoster(kod: string) {
    const taslar: Record<string, string> = {
      r: "♜", n: "♞", b: "♝", q: "♛", k: "♚", p: "♟",
      R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔", P: "♙",
    };
    return taslar[kod] || "";
  }

  const tahtaMatris = fenToBoard(fen);

  return (
    <div
      style={{
        maxWidth: "740px",
        width: "100%",
        backgroundColor: "#ffffff",
        padding: "24px",
        borderRadius: "24px",
        border: "3px solid #8b5cf6",
        boxShadow: "0 10px 30px rgba(139, 92, 246, 0.15)",
        margin: "0 auto",
        textAlign: "center",
      }}
    >
      <span style={{ fontSize: "42px" }}>🗺️⚔️♟️</span>
      <h1 style={{ fontSize: "22px", fontWeight: "900", color: "#5b21b6", margin: "4px 0" }}>
        Satranç Maceraları & Görev Haritası
      </h1>
      <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 14px 0" }}>
        Hikayeleri takip et, taktik bulmacaları çöz ve efsane rozetleri topla!
      </p>

      {/* Puan ve Bölüm Barı */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "#f5f3ff", padding: "10px 16px", borderRadius: "14px", border: "2px solid #ddd6fe", marginBottom: "16px" }}>
        <div style={{ fontSize: "12px", fontWeight: "900", color: "#5b21b6" }}>
          🚩 Bölüm {aktifBolumIndex + 1} / {MACERALAR.length}
        </div>
        <div style={{ fontSize: "13px", fontWeight: "900", color: "#d97706" }}>
          ⭐ Toplam Kulüp Puanı: {toplamPuan}
        </div>
      </div>

      {/* Bölüm Seçici Butonlar */}
      <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginBottom: "16px", flexWrap: "wrap" }}>
        {MACERALAR.map((m, idx) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setAktifBolumIndex(idx);
              bolumuYukle(idx);
            }}
            style={{
              padding: "6px 12px",
              backgroundColor: aktifBolumIndex === idx ? "#7c3aed" : "#f1f5f9",
              color: aktifBolumIndex === idx ? "#ffffff" : "#334155",
              borderRadius: "8px",
              border: "none",
              fontWeight: "bold",
              fontSize: "11px",
              cursor: "pointer",
            }}
          >
            Bölüm {m.id}
          </button>
        ))}
      </div>

      {/* Hikaye Kartı */}
      <div style={{ backgroundColor: "#faf5ff", border: "2px solid #e9d5ff", borderRadius: "16px", padding: "16px", marginBottom: "16px", textAlign: "left" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: "900", color: "#6b21a8", margin: 0 }}>
            {aktifMacera.baslik}
          </h2>
          <span style={{ fontSize: "11px", fontWeight: "bold", backgroundColor: "#fef3c7", color: "#b45309", padding: "3px 8px", borderRadius: "8px" }}>
            Ödül: +{aktifMacera.odulPuan} Puan
          </span>
        </div>
        <p style={{ fontSize: "13px", color: "#3b0764", lineHeight: "1.5", margin: "0 0 10px 0" }}>
          {aktifMacera.hikaye}
        </p>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setIpucuGoster(!ipucuGoster)}
            style={{ padding: "5px 10px", backgroundColor: "#fde68a", color: "#92400e", border: "none", borderRadius: "8px", fontWeight: "bold", fontSize: "11px", cursor: "pointer" }}
          >
            💡 {ipucuGoster ? "İpucunu Gizle" : "İpucu İste"}
          </button>
          <span style={{ fontSize: "11px", fontWeight: "bold", color: "#7c3aed" }}>
            Kazanılacak Rozet: {aktifMacera.rozet}
          </span>
        </div>

        {ipucuGoster && (
          <div style={{ marginTop: "10px", padding: "8px 12px", backgroundColor: "#fffbeb", borderRadius: "8px", fontSize: "12px", color: "#92400e", fontWeight: "bold" }}>
            🔍 İpucu: {aktifMacera.ipucu}
          </div>
        )}
      </div>

      {/* Durum Mesajı */}
      <div
        style={{
          backgroundColor: bolumTamamlandi ? "#dcfce7" : "#f0f9ff",
          border: bolumTamamlandi ? "2px solid #86efac" : "2px solid #bae6fd",
          color: bolumTamamlandi ? "#166534" : "#0369a1",
          padding: "10px",
          borderRadius: "12px",
          fontSize: "12px",
          fontWeight: "bold",
          marginBottom: "14px",
        }}
      >
        {durumMesaji}
      </div>

      {/* İnteraktif Macera Tahtası */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(8, 1fr)",
          gridTemplateRows: "repeat(8, 1fr)",
          width: "360px",
          height: "360px",
          margin: "0 auto 16px auto",
          border: "4px solid #5b21b6",
          borderRadius: "6px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
        }}
      >
        {tahtaMatris.map((satir, r) =>
          satir.map((tas, c) => {
            const dosyaHarfi = dosyalar[c];
            const siraSayisi = 8 - r;
            const kareAdi = `${dosyaHarfi}${siraSayisi}`;
            const beyazKare = (r + c) % 2 === 0;
            const secili = secilenKare === kareAdi;
            const hedefteMi = imkanliKareler.includes(kareAdi);

            let arkaplan = beyazKare ? "#f3e8ff" : "#7c3aed";
            if (secili) arkaplan = "#fde047";
            else if (hedefteMi) arkaplan = beyazKare ? "#fef08a" : "#a855f7";

            return (
              <div
                key={kareAdi}
                onClick={() => handleKareTikla(kareAdi)}
                style={{
                  backgroundColor: arkaplan,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "34px",
                  cursor: "pointer",
                  position: "relative",
                  userSelect: "none",
                  width: "100%",
                  height: "100%",
                }}
              >
                {hedefteMi && tas === "." && (
                  <div
                    style={{
                      width: "12px",
                      height: "12px",
                      backgroundColor: "rgba(0, 0, 0, 0.25)",
                      borderRadius: "50%",
                      position: "absolute",
                    }}
                  />
                )}
                {tasGoster(tas)}
              </div>
            );
          })
        )}
      </div>

      {/* Sonraki Bölüm Butonu */}
      {bolumTamamlandi && (
        <div style={{ marginBottom: "16px" }}>
          <button
            type="button"
            onClick={sonrakiBolumeGec}
            style={{
              padding: "12px 24px",
              backgroundColor: "#16a34a",
              color: "#ffffff",
              borderRadius: "12px",
              border: "none",
              fontWeight: "900",
              fontSize: "13px",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(22, 163, 74, 0.3)",
            }}
          >
            {aktifBolumIndex < MACERALAR.length - 1 ? "🚀 Sonraki Maceraya Geç" : "🔄 Maceraya Baştan Başla"}
          </button>
        </div>
      )}

      {/* Alt Navigasyon */}
      <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
        <Link href="/" style={{ padding: "8px 14px", backgroundColor: "#db2777", color: "#ffffff", borderRadius: "10px", textDecoration: "none", fontWeight: "bold", fontSize: "11px" }}>
          ♟️ Derbi Arenası
        </Link>
        <Link href="/odev" style={{ padding: "8px 14px", backgroundColor: "#ef4444", color: "#ffffff", borderRadius: "10px", textDecoration: "none", fontWeight: "bold", fontSize: "11px" }}>
          📚 Ödevler
        </Link>
        <Link href="/tahtayapici" style={{ padding: "8px 14px", backgroundColor: "#0284c7", color: "#ffffff", borderRadius: "10px", textDecoration: "none", fontWeight: "bold", fontSize: "11px" }}>
          🛠️ Tahta Yapıcı
        </Link>
      </div>
    </div>
  );
}
