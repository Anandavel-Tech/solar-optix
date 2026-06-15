import { useState } from 'react';
import Section from '../ui/Section.jsx';
import KV from '../ui/KV.jsx';
import { inputStyle } from '../ui/NInput.jsx';
import { fmt, fmtL } from '../../utils/solarCalc.js';
import { generatePdfReport } from '../../utils/pdfGenerator.js';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  max-width: 100%;
  height: 100vh; /* Ensure the container takes the full height of the viewport */
  overflow-y: auto; /* Add scrolling for content that overflows */
  box-sizing: border-box;
  color: #b8d8e8;
  font-family: 'Arial', sans-serif;
`;

const SectionContainer = styled.div`
  margin-bottom: 20px;
`;

const SectionLabel = styled.h2`
  font-size: 16px;
  font-weight: bold;
  color: ${(props) => props.accent || '#00e8d5'};
  margin-bottom: 10px;
`;

const KeyValueContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #0a1e28;
`;

const Key = styled.span`
  font-size: 12px;
  color: #b0c4de;
  font-weight: 600;
`;

const Value = styled.span`
  font-size: 12px;
  color: ${(props) => props.color || '#ffffff'};
  font-weight: 700;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  font-size: 12px;
  color: #ffffff;
  background-color: #1a1a1a;
  border: 1px solid #00e8d5;
  border-radius: 4px;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.3s;

  &:focus {
    border-color: #00ff88;
  }
`;

const AnalysisContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background-color: #030810;
  border: 1px solid #0a1e28;
  border-radius: 8px;
  color: #b8d8e8;
  font-family: 'Arial', sans-serif;
  overflow-y: auto;
  max-height: 100%;
`;

const AnalysisSection = styled.div`
  margin-bottom: 20px;
`;

const AnalysisLabel = styled.h2`
  font-size: 16px;
  font-weight: bold;
  color: ${(props) => props.accent || '#00e8d5'};
  margin-bottom: 10px;
`;

const AnalysisContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
`;

const AnalysisItem = styled.div`
  background: #030810;
  border: 1px solid #0a1e28;
  padding: 9px 10px;
  border-radius: 4px;
`;

const AnalysisItemLabel = styled.div`
  font-size: 8px;
  color: #1a4555;
  font-family: 'var(--font-mono)';
  letter-spacing: 1px;
  margin-bottom: 3px;
`;

const AnalysisItemValue = styled.div`
  font-size: ${(props) => (props.big ? '16px' : '13px')};
  font-weight: 700;
  color: ${(props) => props.color || '#ffffff'};
  font-family: 'var(--font-mono)';
`;

export default function HomeTab({ house, result, client, setClient }) {
  const [isGenerating, setIsGenerating] = useState(false);

  if (!client.name) {
    setClient((c) => ({ ...c, name: 'ANANDA VEL B' }));
  }

  const handleGenerateReport = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      await generatePdfReport({ client, house, result });
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF. Check console.");
    } finally {
      setIsGenerating(false);
    }
  };

  const totalRooms =
    house.bedrooms +
    house.bathrooms +
    house.kitchens +
    house.livingRooms +
    (house.hasStudy ? 1 : 0) +
    (house.hasStoreroom ? 1 : 0);

  const textInput = (field) => (
    <Input
      value={client[field]}
      onChange={(e) => setClient((c) => ({ ...c, [field]: e.target.value }))}
    />
  );

  return (
    <Container>
      <SectionContainer>
        <SectionLabel accent="#00e8d5">Client</SectionLabel>
        <KeyValueContainer>
          <Key>Client Name</Key>
          {textInput('name')}
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>Location</Key>
          {textInput('location')}
        </KeyValueContainer>
      </SectionContainer>

      <SectionContainer>
        <SectionLabel accent="#00c8ff">House Details</SectionLabel>
        <KeyValueContainer>
          <Key>TOTAL AREA</Key>
          <Value>{`${Math.round(house.length * house.width * house.floors)} sq m`}</Value>
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>FLOORS</Key>
          <Value>{house.floors}</Value>
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>TOTAL HEIGHT</Key>
          <Value>{`${fmt(house.floorHeight * house.floors, 1)} m`}</Value>
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>TOTAL ROOMS</Key>
          <Value>{totalRooms}</Value>
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>ROOF AREA</Key>
          <Value>{`${house.roofArea} m²`}</Value>
        </KeyValueContainer>
      </SectionContainer>

      <SectionContainer>
        <SectionLabel accent="#ffaa22">Electronic Usage</SectionLabel>
        <KeyValueContainer>
          <Key>LED LIGHTS</Key>
          <Value color="#b8d8e8">{`${house.bedrooms * 3 + house.livingRooms * 5 + house.kitchens * 3} Units`}</Value>
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>FANS</Key>
          <Value color="#b8d8e8">{`${house.bedrooms + house.livingRooms + house.kitchens} Units`}</Value>
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>AC UNITS</Key>
          <Value color="#b8d8e8">{`${house.acBedrooms || 0} (Inverter)`}</Value>
        </KeyValueContainer>
        <KeyValueContainer>
          <Key>EV / BIKE</Key>
          <Value color="#b8d8e8">{house.hasGarage ? '1 Car (EV), 1 Bike' : 'None'}</Value>
        </KeyValueContainer>
      </SectionContainer>

      <SectionContainer>
        <SectionLabel accent="#888">Roof Area</SectionLabel>
        <KeyValueContainer>
          <Key>TOTAL ROOF SPACE</Key>
          <Value>{`${house.roofArea} m²`}</Value>
        </KeyValueContainer>
      </SectionContainer>

      <SectionContainer>
        <SectionLabel accent="#00e8d5">System Analysis (Indian Standards)</SectionLabel>
        <AnalysisContainer>
          <AnalysisSection>
            <AnalysisLabel accent="#00e8d5">System Analysis (Indian Standards)</AnalysisLabel>
            <AnalysisContent>
              {[{
                l: 'RECOMMENDED SOLAR',
                v: `${fmt(result.recKW)} kWp`,
                c: '#00e8d5',
                big: true
              }, {
                l: 'ESTIMATED INSTALL',
                v: `[${result.panels} Panels]`,
                c: '#00e8d5',
                big: true
              }, {
                l: 'MONTHLY SAVINGS',
                v: `${fmtL(result.monthlySav)} INR`,
                c: '#00ff88',
                big: false
              }, {
                l: 'YEARLY SAVINGS',
                v: `${fmtL(result.yearlySav)} INR`,
                c: '#00ff88',
                big: false
              }, {
                l: 'INVESTMENT',
                v: fmtL(result.net),
                c: '#b8d8e8',
                big: false
              }, {
                l: 'PAYBACK',
                v: `${fmt(result.payback, 1)} Years`,
                c: '#b8d8e8',
                big: false
              }].map(({ l, v, c, big }) => (
                <AnalysisItem key={l}>
                  <AnalysisItemLabel>{l}</AnalysisItemLabel>
                  <AnalysisItemValue big={big} color={c}>{v}</AnalysisItemValue>
                </AnalysisItem>
              ))}
            </AnalysisContent>
          </AnalysisSection>
        </AnalysisContainer>
      </SectionContainer>

      <button
        onClick={handleGenerateReport}
        disabled={isGenerating}
        style={{
          width: '100%',
          padding: 12,
          background: isGenerating ? 'rgba(0, 232, 213, 0.1)' : 'transparent',
          border: '1px solid #00e8d5',
          color: isGenerating ? '#8ab8c8' : '#00e8d5',
          fontSize: 14,
          fontWeight: 700,
          fontFamily: 'var(--font-mono)',
          letterSpacing: 1,
          textTransform: 'uppercase',
          cursor: isGenerating ? 'wait' : 'pointer',
          borderRadius: '4px',
          transition: 'all 0.2s',
        }}
      >
        {isGenerating ? 'GENERATING PROPOSAL...' : 'GENERATE REPORT'}
      </button>
    </Container>
  );
}
