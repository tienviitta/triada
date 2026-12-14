import './styles.css';
import { parseFlow, serializeFlow, type FlowState } from './flow/flowState';
import { renderFlow } from './ui/flowView';

const app = document.querySelector<HTMLElement>('#app')!;

let state: FlowState = parseFlow(location.hash);

function commit(next: FlowState): void {
  state = next;
  history.replaceState(null, '', `#${serializeFlow(state)}`);
  render();
}

function render(): void {
  renderFlow(app, state, commit);
}

window.addEventListener('hashchange', () => {
  state = parseFlow(location.hash);
  render();
});

render();
