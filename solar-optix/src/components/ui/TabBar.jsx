import styled from 'styled-components';

const TabBarContainer = styled.div`
  display: flex;
  justify-content: flex-start;
  overflow-x: auto;
  gap: 4px;
  background-color: #030810;
  border-bottom: 1px solid #0a1e28;
  padding: 10px 4px 0 4px;

  /* Hide scrollbar for cleaner look */
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none; /* IE and Edge */
  scrollbar-width: none; /* Firefox */
`;

const Tab = styled.div`
  font-size: 10px; /* Reduced for better fit */
  font-family: var(--font-display, sans-serif);
  font-weight: 700;
  letter-spacing: 0.5px;
  white-space: nowrap;
  flex-shrink: 0;
  color: ${(props) => (props.active ? '#00e8d5' : '#5a7888')}; /* Dimmed inactive for contrast */
  cursor: pointer;
  padding: 8px 12px;
  border-bottom: ${(props) => (props.active ? '2px solid #00e8d5' : '2px solid transparent')};
  transition: all 0.2s ease;

  &:hover {
    color: #00e8d5;
  }
`;

export default function TabBar({ active, onSelect }) {
  const tabs = ['HOME', 'DESIGN', 'ROOMS', 'LOADS', 'ANALYSIS', 'REPORTS'];

  return (
    <TabBarContainer>
      {tabs.map((tab) => (
        <Tab
          key={tab}
          active={active === tab}
          onClick={() => onSelect(tab)}
        >
          {tab}
        </Tab>
      ))}
    </TabBarContainer>
  );
}
