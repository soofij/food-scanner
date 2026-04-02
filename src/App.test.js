import { render, screen } from '@testing-library/react';
import App from './App';

test('renders food scanner title', () => {
  render(<App />);
  const titleElement = screen.getByText(/food scanner/i);
  expect(titleElement).toBeInTheDocument();
});
