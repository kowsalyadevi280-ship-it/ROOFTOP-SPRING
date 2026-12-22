
.game-stage {
  position: relative;
  width: 100%;
  max-width: 800px;
}
.overlay-screen {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  background: rgba(15, 23, 42, 0.85);
  border-radius: 8px;
  padding: 24px;
}

.overlay-screen.hidden,
.sub-panel.hidden {
  display: none;
}

.game-title {
  font-size: 3rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #38bdf8;
  text-shadow: 0 4px 16px rgba(56, 189, 248, 0.35);
}

.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 240px;
}

.menu-btn {
  padding: 12px 20px;
  font-size: 1rem;
  font-weight: 600;
  color: #f8fafc;
  background-color: #334155;
  border: 1px solid #475569;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.1s ease;
}

.menu-btn:hover {
  background-color: #475569;
  transform: translateY(-1px);
}

.menu-btn.primary {
  background-color: #0284c7;
  border-color: #38bdf8;
}

.menu-btn.primary:hover {
  background-color: #0369a1;
}

.menu-btn.selected {
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.35);
}

.menu-btn.small {
  padding: 8px 16px;
  font-size: 0.9rem;
}

.sub-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  background-color: #1e293b;
  border: 1px solid #475569;
  border-radius: 8px;
  padding: 20px 28px;
  max-width: 360px;
  text-align: center;
}

.sub-panel p {
  font-size: 0.95rem;
  color: #cbd5e1;
  line-height: 1.5;
}

.level-grid {
  display: flex;
  gap: 10px;
}
