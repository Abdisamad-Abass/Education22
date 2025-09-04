
import './style.css';
import axios from 'axios';

document.getElementById('app').innerHTML = `
  <h2>Select Match Result</h2>
  <form id="matchForm">
    <input type="text" placeholder="Team 1" id="team1" required />
    <input type="text" placeholder="Team 2" id="team2" required />
    <input type="text" placeholder="Winner" id="winner" required />
    <input type="text" placeholder="Round (e.g., Quarterfinal)" id="round" required />
    <button type="submit">Submit</button>
  </form>
  <h3>Match History</h3>
  <ul id="history"></ul>
`;

const form = document.getElementById('matchForm');
const historyList = document.getElementById('history');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    team1: document.getElementById('team1').value,
    team2: document.getElementById('team2').value,
    winner: document.getElementById('winner').value,
    round: document.getElementById('round').value,
  };
  await axios.post('http://localhost:5000/matches', data);
  loadMatches();
});

async function loadMatches() {
  const res = await axios.get('http://localhost:5000/matches');
  historyList.innerHTML = res.data.map(m => `<li>${m.round}: ${m.team1} vs ${m.team2} - Winner: ${m.winner}</li>`).join('');
}

loadMatches();
