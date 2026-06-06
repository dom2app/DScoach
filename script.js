const app = {
    atleti: JSON.parse(localStorage.getItem('listaAtleti')) || [],
    atletaCorrente: null,

    salvaDati() { localStorage.setItem('listaAtleti', JSON.stringify(this.atleti)); },

    renderizzaAtleti() {
        let html = `<h1>Atleti</h1><button onclick="app.aggiungiAtleta()">+ Nuovo Atleta</button><div style="margin-top:20px;">`;
        this.atleti.forEach((a, i) => {
            html += `<div style="background:#121212; padding:15px; margin-bottom:10px; border:1px solid #333; display:flex; justify-content:space-between; align-items:center;">
                        <span onclick="app.selezionaAtleta(${i})" style="cursor:pointer; font-weight:bold; color:white;">${a.nome}</span>
                        <button onclick="app.eliminaAtleta(${i})" style="background:#cc0000; color:white;">🗑️</button>
                     </div>`;
        });
        document.getElementById('mainContent').innerHTML = html + `</div>`;
    },

    aggiungiAtleta() {
        const nome = prompt("Nome atleta:");
        if (nome) { this.atleti.push({ nome, storico: [] }); this.salvaDati(); this.renderizzaAtleti(); }
    },

    eliminaAtleta(i) {
        if (confirm("Eliminare atleta?")) { this.atleti.splice(i, 1); this.salvaDati(); this.renderizzaAtleti(); }
    },

    selezionaAtleta(i) {
        this.atletaCorrente = this.atleti[i];
        document.getElementById('mainContent').innerHTML = `
            <div style="margin-bottom:20px;"><button onclick="app.renderizzaAtleti()">⬅ Indietro</button></div>
            <h1>${this.atletaCorrente.nome}</h1>
            <button onclick="app.mostraCheck()">Gestisci Check</button>
            <div style="width:100%; height:300px; margin-top:20px;"><canvas id="graficoPeso"></canvas></div>
        `;
        this.disegnaGrafico();
    },

    disegnaGrafico() {
        const ctx = document.getElementById('graficoPeso').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.atletaCorrente.storico.map(s => s.data),
                datasets: [{ label: 'Peso (kg)', data: this.atletaCorrente.storico.map(s => s.peso), borderColor: '#2ed52e', tension: 0.1 }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    },

    mostraCheck() {
        let html = `<div style="margin-bottom:20px;"><button onclick="app.selezionaAtleta(app.atleti.indexOf(app.atletaCorrente))">⬅ Indietro</button></div>
            <h1>Check: ${this.atletaCorrente.nome}</h1>
            <div style="background:#121212; padding:20px; border:1px solid #333;">
                Peso (kg): <input type="number" id="pesoInput"> <input type="file" id="fotoInput" multiple accept="image/*">
                <button onclick="app.salvaCheck()">Salva</button>
            </div>
            <table><tr><th>Data</th><th>Peso</th><th>Foto</th><th>X</th></tr>
            ${this.atletaCorrente.storico.map((s, idx) => `<tr><td>${s.data}</td><td>${s.peso}</td>
            <td>${s.foto.map((f, fIdx) => `<a href="${f}" download="foto_${s.data}_${fIdx}.png"><img src="${f}" style="width:50px; height:50px; object-fit:cover; cursor:pointer;"></a>`).join('')}</td>
            <td><button onclick="app.eliminaCheck(${idx})" style="background:#cc0000;">X</button></td></tr>`).join('')}
            </table>`;
        document.getElementById('mainContent').innerHTML = html;
    },

    async salvaCheck() {
        const peso = document.getElementById('pesoInput').value;
        const files = document.getElementById('fotoInput').files;
        if (!peso) return;
        let foto = [];
        for (let f of files) foto.push(await new Promise(r => { let reader = new FileReader(); reader.onload = e => r(e.target.result); reader.readAsDataURL(f); }));
        this.atletaCorrente.storico.push({ data: new Date().toLocaleDateString(), peso, foto });
        this.salvaDati(); this.mostraCheck();
    },

    eliminaCheck(idx) { this.atletaCorrente.storico.splice(idx, 1); this.salvaDati(); this.mostraCheck(); }
};

app.renderizzaAtleti();