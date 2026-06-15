import { useState } from 'react'
import TabBar from './ui/TabBar.jsx'
import BlinkDot from './ui/BlinkDot.jsx'
import HomeTab     from './tabs/HomeTab.jsx'
import DesignTab   from './tabs/DesignTab.jsx'
import RoomsTab    from './tabs/RoomsTab.jsx'
import LoadsTab    from './tabs/LoadsTab.jsx'
import AnalysisTab from './tabs/AnalysisTab.jsx'
import ReportsTab  from './tabs/ReportsTab.jsx'
import { fmt, fmtL } from '../utils/solarCalc.js'
import styled from 'styled-components';

// Styled components
const PanelContainer = styled.div`
  width: 340px;
  flex-shrink: 0;
  background: #030710;
  border-left: 1px solid #0a1820;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const PanelHeader = styled.div`
  padding: 12px 16px 0;
  border-bottom: 1px solid #0a1820;
  flex-shrink: 0;
`;

const LogoMark = styled.div`
  width: 18px;
  height: 18px;
  border: 1px solid #00e8d5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  div {
    width: 7px;
    height: 7px;
    background: #00e8d5;
  }
`;

const LogoText = styled.div`
  font-size: 11px;
  font-weight: 700;
  color: #b8d8e8;
  font-family: var(--font-display);
  letter-spacing: 1px;
`;

const LogoSubText = styled.div`
  font-size: 7px;
  color: #1a4030;
  letter-spacing: 0.5px;
`;

const TabContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 4px 16px 20px;
  animation: fadeIn 0.18s ease;
`;

const FooterStatus = styled.div`
  height: 26px;
  background: #020508;
  border-top: 1px solid #0a1820;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  flex-shrink: 0;
`;

const FooterText = styled.span`
  font-size: 7px;
  color: #1a4030;
`;

export default function Panel({
  house, setHouse,
  appliances, setAppliances,
  result,
  client, setClient,
}) {
  const [activeTab, setActiveTab] = useState('HOME')

  const tabContent = {
    HOME:     <HomeTab     house={house} result={result} client={client} setClient={setClient} />,
    DESIGN:   <DesignTab   house={house} setHouse={setHouse} />,
    ROOMS:    <RoomsTab    house={house} setHouse={setHouse} />,
    LOADS:    <LoadsTab    appliances={appliances} setAppliances={setAppliances} />,
    ANALYSIS: <AnalysisTab result={result} house={house} />,
    REPORTS:  <ReportsTab  result={result} house={house} client={client} />,
  }

  return (
    <PanelContainer>
      {/* ── Panel Header ── */}
      <PanelHeader>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <LogoMark>
            <div />
          </LogoMark>
          <div>
            <LogoText>SOLAR_OPTIX: PROJECT DASHBOARD</LogoText>
            <LogoSubText>Smart Design. Precise Analysis. Clean Energy.</LogoSubText>
          </div>
        </div>
        <TabBar active={activeTab} onSelect={setActiveTab} />
      </PanelHeader>

      {/* ── Tab Content (scrollable) ── */}
      <TabContent key={activeTab}>
        {tabContent[activeTab]}
      </TabContent>

      {/* ── Footer Status Strip ── */}
      <FooterStatus>
        <div style={{ display: 'flex', gap: 10 }}>
          <FooterText>☀ {fmt(result.recKW)} kWp</FooterText>
          <FooterText>⬡ {result.panels}P</FooterText>
          <FooterText>{house.floors}F / {fmt(house.floorHeight * house.floors, 1)} m</FooterText>
          <FooterText>{fmtL(result.monthlySav)}/mo</FooterText>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <BlinkDot color="#00e8d5" />
          <FooterText>LIVE COMPUTE</FooterText>
        </div>
      </FooterStatus>
    </PanelContainer>
  )
}
