import { useState, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
delete L.Icon.Default.prototype._getIconUrl;


const greenIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
});

const yellowIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  iconSize: [32, 32],
});

const redIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
});

function App() {
  const [kecamatan, setKecamatan] = useState([]);
  const [kelurahan, setKelurahan] = useState([]);
  const [selectedKecamatan, setSelectedKecamatan] = useState("");

  const [data, setData] = useState([]);

  const [form, setForm] = useState({
    nama_lokasi: "",
    latitude: "",
    longitude: "",
    kapasitas_max: "",
    kelurahan_id: ""
  });

  const [isi, setIsi] = useState({
    lokasi_id: "",
    volume_kg: "",
    jenis_sampah: "",
    petugas: ""
  });

  const loadData = () => {
    fetch("http://localhost:3000/api/lokasi")
      .then(res => res.json())
      .then(setData);
  };

  useEffect(() => {
  fetch("http://localhost:3000/api/kecamatan")
    .then(res => res.json())
    .then(setKecamatan);

  loadData(); // 🔥 ini penting
  }, []);


  const dataPerKecamatan = Object.values(
  data.reduce((acc, item) => {
    if (!acc[item.nama_kecamatan]) {
      acc[item.nama_kecamatan] = {
        nama: item.nama_kecamatan,
        kapasitas: 0,
        terisi: 0
      };
    }

    acc[item.nama_kecamatan].kapasitas += item.kapasitas_max;
    acc[item.nama_kecamatan].terisi += item.terisi;

    return acc;
  }, {})
);
  const handleKecamatanChange = (id) => {
  setSelectedKecamatan(id);

  fetch(`http://localhost:3000/api/kelurahan/${id}`)
    .then(res => res.json())
    .then(setKelurahan);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await fetch("http://localhost:3000/api/lokasi", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    });

    setForm({
      nama_lokasi: "",
      latitude: "",
      longitude: "",
      kapasitas_max: ""
    });

    loadData();
  };

  const handleIsi = async (e) => {
    e.preventDefault();

    await fetch("http://localhost:3000/api/pengisian", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(isi)
    });

    setIsi({
      lokasi_id: "",
      volume_kg: "",
      jenis_sampah: "",
      petugas: ""
    });

    loadData();
  };

  return (
  <div className="min-h-screen bg-gray-100 p-6">
    <div className="max-w-5xl mx-auto">

      <h1 className="text-3xl font-bold text-center mb-6">
        ♻️ Dashboard KomposPit
      </h1>

      {/* FORM LOKASI */}
      <div className="bg-white p-4 rounded-xl shadow mb-4">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          <select
  		className="w-full border p-2 rounded"
  		onChange={(e) => handleKecamatanChange(e.target.value)}
		>
  		<option value="">Pilih Kecamatan</option>
  		{kecamatan.map(k => (
    		<option key={k.id} value={k.id}>
      		{k.nama_kecamatan}
    		</option>
  		))}
		</select>

	 <select
  		className="w-full border p-2 rounded"
  		value={form.kelurahan_id || ""}
  		onChange={(e) =>
    		setForm({ ...form, kelurahan_id: e.target.value })
  		}
		>
  		<option value="">Pilih Kelurahan</option>
  		{kelurahan.map(k => (
    		<option key={k.id} value={k.id}>
      		{k.nama_kelurahan}
    		</option>
  		))}
		</select>
	  <input className="w-full border p-2 rounded" placeholder="Nama Lokasi"
            value={form.nama_lokasi}
            onChange={(e)=>setForm({...form,nama_lokasi:e.target.value})}
          />
          <input className="w-full border p-2 rounded" placeholder="Latitude"
            value={form.latitude}
            onChange={(e)=>setForm({...form,latitude:e.target.value})}
          />
          <input className="w-full border p-2 rounded" placeholder="Longitude"
            value={form.longitude}
            onChange={(e)=>setForm({...form,longitude:e.target.value})}
          />
          <input className="w-full border p-2 rounded" placeholder="Kapasitas"
            value={form.kapasitas_max}
            onChange={(e)=>setForm({...form,kapasitas_max:e.target.value})}
          />
          <button className="bg-green-600 text-white rounded px-3">
            Tambah
          </button>
        </form>
      </div>

      {/* FORM PENGISIAN */}
      <div className="bg-white p-4 rounded-xl shadow mb-4">
        <h2 className="font-semibold mb-2">Input Pengisian</h2>

        <form
          onSubmit={handleIsi}
          className="grid grid-cols-2 md:grid-cols-5 gap-2"
        >
          <select className="w-full border p-2 rounded"
            value={isi.lokasi_id}
            onChange={(e)=>setIsi({...isi,lokasi_id:e.target.value})}
          >
            <option value="">Pilih Lokasi</option>
            {data.map(l=>(
              <option key={l.id} value={l.id}>
                {l.nama_lokasi}
              </option>
            ))}
          </select>

          <input className="w-full border p-2 rounded" placeholder="Volume"
            value={isi.volume_kg}
            onChange={(e)=>setIsi({...isi,volume_kg:e.target.value})}
          />

          <input className="w-full border p-2 rounded" placeholder="Jenis"
            value={isi.jenis_sampah}
            onChange={(e)=>setIsi({...isi,jenis_sampah:e.target.value})}
          />

          <input className="w-full border p-2 rounded" placeholder="Petugas"
            value={isi.petugas}
            onChange={(e)=>setIsi({...isi,petugas:e.target.value})}
          />

          <button className="bg-blue-600 text-white rounded px-3">
            Tambah
          </button>
        </form>
      </div>
      
      const totalKapasitas = data.reduce((a,b)=a+b.kapasitas_max,0);
      const totalTerisi = data.reduce((a,b)=a+b.terisi,0);
      <div className="bg-white p-4 rounded-xl shadow mb-4">
  <h2 className="font-semibold mb-3">Grafik Per Kecamatan</h2>

  <div className="w-full h-[300px]">
    <ResponsiveContainer>
      <BarChart data={dataPerKecamatan}>
        <XAxis dataKey="nama" hide />
        <YAxis />
        <Tooltip />
        <Bar dataKey="kapasitas" />
        <Bar dataKey="terisi" />
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>
      {/* MAP */}
      <div className="bg-white p-4 rounded-xl shadow mb-4">
        <h2 className="font-semibold mb-2">Peta Lokasi</h2>
        <div className="h-[500px] w-full">
          <MapContainer
           center={[-6.9, 107.6]}
            zoom={13}
            style={{ height: "100%", width: "100%" }}
            >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {data.map(lokasi=>{
              const persen=(lokasi.terisi/lokasi.kapasitas_max)*100;

              const icon = new L.Icon({
                iconUrl:
                  persen>90
                    ?"https://maps.google.com/mapfiles/ms/icons/red-dot.png"
                    :persen>70
                    ?"https://maps.google.com/mapfiles/ms/icons/yellow-dot.png"
                    :"https://maps.google.com/mapfiles/ms/icons/green-dot.png",
                iconSize:[32,32]
              });

              return (
                <Marker key={lokasi.id}
                  position={[lokasi.latitude,lokasi.longitude]}
                  icon={icon}
                >
                  <Popup>
                    <b>{lokasi.nama_lokasi}</b><br />
  			{lokasi.nama_kelurahan} - {lokasi.nama_kecamatan}<br />
  			Terisi: {lokasi.terisi} kg
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        </div>
      </div>

      {/* CARD DATA */}
      <div className="grid md:grid-cols-2 gap-4">
        {data.map(item=>{
          const persen=(item.terisi/item.kapasitas_max)*100;

          let color="bg-green-500";
          if(persen>90) color="bg-red-500";
          else if(persen>70) color="bg-yellow-500";

          return(
            <div key={item.id} className="bg-white p-3 rounded-xl shadow hover:shadow-lg transition">
              <h3 className="font-semibold text-sm">{item.nama_lokasi}</h3>
	             <p className="text-xs text-gray-500">
  		          {item.nama_kelurahan} - {item.nama_kecamatan}
	              </p>
              <p>Kapasitas: {item.kapasitas_max} kg</p>
              <p>Terisi: {item.terisi} kg</p>

              <p className="text-sm font-bold mt-2">{persen.toFixed(1)}%</p>

              <div className="w-full bg-gray-200 h-3 rounded mt-2">
                <div className={`${color} h-3 rounded`}
                  style={{width:`${persen}%`}}
                />
              </div>
            </div>
          )
        })}
      </div>

    </div>
  </div>
);
}

export default App;
