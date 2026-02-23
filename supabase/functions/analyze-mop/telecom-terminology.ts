// Telecom Terminology Reference Database
// =========================================
// This file provides a structured vocabulary of vendor products, model names,
// protocols, CLI commands, and rain-specific systems for each technology domain.
// The AI uses this reference to correctly recognize and evaluate MOP content.
//
// MAINTENANCE: To add new terms, add entries to the appropriate domain in
// DOMAIN_TERMINOLOGY below. Alternatively, update docs/terminology-template.csv
// in Excel and ask Claude to merge the new rows into this file.

// --- Type Definitions ---

export interface VendorEntry {
  vendor: string;
  products: string[];
}

export interface PlatformEntry {
  name: string;
  context: string;
}

export interface AcronymEntry {
  acronym: string;
  expansion: string;
}

export interface DomainTerminology {
  domainName: string;
  vendors: VendorEntry[];
  networkElements: string[];
  protocols: string[];
  platforms: PlatformEntry[];
  acronyms: AcronymEntry[];
  commonCommands: string[];
  rainSpecific: string[];
}

// --- Terminology Database ---

export const DOMAIN_TERMINOLOGY: Record<string, DomainTerminology> = {

  // ============================================================
  // IP CORE
  // ============================================================
  "IPCORE": {
    domainName: "IP Core Network",
    vendors: [
      { vendor: "Nokia", products: ["7750 SR (SR-7, SR-12, SR-14s)", "7250 IXR", "7210 SAS", "SR OS (SROS/TiMOS)", "NSP (Network Services Platform)", "NFM-P", "MAG-c"] },
      { vendor: "Huawei", products: ["NetEngine 8000 series", "NE40E", "NE20E", "ATN 910C", "ATN 950D", "NCE-IP (iMaster NCE)", "U2020 (iManager)", "NE8000-X8", "NE8000-M8", "NE8000-M14", "CE12804S", "CE6855", "CE6851", "CE6881", "E1000 (Firewall)", "E9000E (Firewall)", "S5732", "S6730", "S12700 (Agg switch)"] },
      { vendor: "Juniper", products: ["MX-series (MX204, MX304, MX480, MX960)", "PTX-series", "QFX-series", "Junos OS", "Paragon Pathfinder", "Paragon Insights"] },
      { vendor: "Cisco", products: ["ASR 9000 series", "NCS 5500 series", "NCS 540", "IOS-XR", "NSO (Network Services Orchestrator)", "Crosswork"] },
    ],
    networkElements: [
      "PE (Provider Edge) router",
      "P (Provider/Core) router",
      "CE (Customer Edge) router",
      "Route Reflector (RR)",
      "ASBR (AS Boundary Router)",
      "BNG (Broadband Network Gateway)",
      "NAP (Network Access Point)",
      "IXP (Internet Exchange Point)",
      "IX Peer",
      "ABR (Area Border Router)",
      "CSR (Cell Site Router)",
      "IGW (Internet Gateway)",
      "GI Firewall (Gi interface firewall)",
      "CDN Switch (Content Delivery Network switch)",
      "fDC (Fabric Data Center switch)",
    ],
    protocols: [
      "BGP (iBGP, eBGP, BGP-LS, BGP-EVPN)",
      "OSPF (OSPFv2, OSPFv3)",
      "IS-IS (IS-IS SR, IS-IS TE)",
      "MPLS (LDP, RSVP-TE)",
      "Segment Routing (SR-MPLS, SRv6, SR-TE, SR Policy)",
      "BFD (Bidirectional Forwarding Detection)",
      "VRRP / HSRP",
      "L2VPN (VPLS, VPWS, EVPN-MPLS, EVPN-VXLAN)",
      "L3VPN (VRF, VPRNs)",
      "GRE / IPsec / VXLAN",
      "PIM (SSM, ASM) / IGMP / MLD / MSDP",
      "LLDP / LACP / MC-LAG",
      "NETCONF / YANG / gNMI / gRPC",
      "SNMP (v2c, v3)",
      "RADIUS / TACACS+",
    ],
    platforms: [
      { name: "LibreNMS", context: "Network monitoring, alerting, and autodiscovery" },
      { name: "Oxidized", context: "Configuration backup and change tracking" },
      { name: "NetBox", context: "IPAM and DCIM documentation" },
      { name: "OcularIP", context: "IP address management and network visibility" },
      { name: "Grafana", context: "Dashboard and metric visualization" },
      { name: "Ansible", context: "Network automation and configuration management" },
      { name: "PGAdmin", context: "PostgreSQL database management tool" },
    ],
    acronyms: [
      { acronym: "CoPP", expansion: "Control Plane Policing" },
      { acronym: "TI-LFA", expansion: "Topology Independent Loop-Free Alternate" },
      { acronym: "ECMP", expansion: "Equal Cost Multi-Path" },
      { acronym: "RD", expansion: "Route Distinguisher" },
      { acronym: "RT", expansion: "Route Target" },
      { acronym: "SID", expansion: "Segment Identifier" },
      { acronym: "LSP", expansion: "Label Switched Path" },
      { acronym: "VRF", expansion: "Virtual Routing and Forwarding" },
      { acronym: "VPRN", expansion: "Virtual Private Routed Network (Nokia)" },
      { acronym: "SAP", expansion: "Service Access Point (Nokia)" },
      { acronym: "SDP", expansion: "Service Distribution Point (Nokia)" },
      { acronym: "FIB", expansion: "Forwarding Information Base" },
      { acronym: "RIB", expansion: "Routing Information Base" },
      { acronym: "TTM", expansion: "Tunnel Table Manager" },
      { acronym: "QoS", expansion: "Quality of Service" },
      { acronym: "ACL", expansion: "Access Control List" },
      { acronym: "MTU", expansion: "Maximum Transmission Unit" },
      { acronym: "BGP-LU", expansion: "BGP Labeled Unicast" },
      { acronym: "IGW", expansion: "Internet Gateway" },
      { acronym: "GI", expansion: "Gi Interface (GGSN/PGW to external)" },
      { acronym: "CDN", expansion: "Content Delivery Network" },
      { acronym: "fDC", expansion: "Fabric Data Center (switch)" },
      { acronym: "GGC", expansion: "Google Global Cache" },
    ],
    commonCommands: [
      "show router bgp summary",
      "show router bgp neighbor <ip>",
      "show router ospf neighbor",
      "show router isis adjacency",
      "show router mpls lsp",
      "show router route-table",
      "show router interface",
      "show service sap-using",
      "show service id <id> base",
      "show port",
      "admin rollback",
      "configure router",
      "commit",
      "admin save",
      "tools dump router bgp routes",
      "display bgp peer (Huawei)",
      "display ip routing-table (Huawei)",
      "show bgp summary (Juniper/Cisco)",
      "show route (Juniper)",
      "show ip route (Cisco)",
      "route-policy <name> permit/deny node <n> (Huawei - BGP route policy)",
      "peer <ip> as-number <asn> (Huawei - BGP peer config)",
      "display bgp routing-table (Huawei)",
      "display current-configuration interface (Huawei)",
      "display vlan (Huawei - show VLAN config)",
      "display interface GigabitEthernet (Huawei)",
      "ip route-static (Huawei - static route)",
    ],
    rainSpecific: [
      "NAP peering partners",
      "INX peering",
      "IX Peers Additions",
      "CSR (Cell Site Router)",
      "Aggregation links (Agg Links)",
      "ATN routers (Access Transport Nodes)",
      "IPCORE Physical Connection",
      "Router / Switch Housekeeping",
      "DC site codes: VFS (Vodafone Site), TRI (Teraco Isando), RFX (Rosebank FX), TRC (Teraco CT)",
      "CDN providers: Netflix Open Connect, Apple CDN, Akamai, Cloudflare, GGC (Google Global Cache)",
      "IGW peering and transit links",
      "GI Firewall policy changes",
      "CDN switch onboarding",
      "BGP AS37105 (rain primary ASN)",
    ],
  },

  // ============================================================
  // PACKET CORE
  // ============================================================
  "Packet Core": {
    domainName: "Packet Core (Mobile Core Network)",
    vendors: [
      { vendor: "Huawei", products: ["CloudCore 5GC", "USN9810 (Unified Service Node)", "UGW9811 (Unified Gateway)", "iMaster NCE", "eSight", "MML (Man-Machine Language) CLI", "CME (Configuration Management Element)", "UDG (Unified Data Gateway)", "UNC (Unified Network Controller)", "UPCF (User Plane Congestion Function)", "SMSF (SMS Function)"] },
      { vendor: "SICAP", products: ["SICAP EIR (Equipment Identity Register)"] },
      { vendor: "Hepic/QXIP", products: ["Hepic (VoLTE/VoNR signaling analysis)", "QXIP (QoE analytics)"] },
      { vendor: "Exomi", products: ["Exomi (mobile data monetization/policy)"] },
      { vendor: "PortaOne", products: ["PortaSwitch (VoIP/billing platform)", "PortaBilling"] },
      { vendor: "Nokia", products: ["CloudMobility (CMM)", "CBAM (Cloud Band Application Manager)", "NetAct", "MAS (Mobility Analytics Server)"] },
      { vendor: "Ericsson", products: ["Cloud Packet Core", "Packet Core Gateway", "ENM (Ericsson Network Manager)"] },
      { vendor: "ZTE", products: ["CloudServCore", "ZXUN xGW", "NetNumen"] },
    ],
    networkElements: [
      "AMF (Access and Mobility Management Function)",
      "SMF (Session Management Function)",
      "UPF (User Plane Function)",
      "PCF (Policy Control Function)",
      "UDM (Unified Data Management)",
      "AUSF (Authentication Server Function)",
      "NSSF (Network Slice Selection Function)",
      "NRF (Network Repository Function)",
      "NEF (Network Exposure Function)",
      "MME (Mobility Management Entity - 4G)",
      "SGW (Serving Gateway - 4G)",
      "PGW (PDN Gateway - 4G)",
      "HSS (Home Subscriber Server - 4G)",
      "PCRF (Policy and Charging Rules Function - 4G)",
      "GGSN (Gateway GPRS Support Node - 3G)",
      "SGSN (Serving GPRS Support Node - 3G)",
      "UDG (Unified Data Gateway)",
      "DRA (Diameter Routing Agent)",
      "SPS (Signaling Processing System)",
      "EIR (Equipment Identity Register)",
    ],
    protocols: [
      "GTP-C / GTP-U (GPRS Tunneling Protocol)",
      "Diameter (Gx, Gy, Gz, Ro, S6a, S6b, Cx)",
      "HTTP/2 SBI (Service Based Interface)",
      "PFCP (Packet Forwarding Control Protocol)",
      "SCTP (Stream Control Transmission Protocol)",
      "S1AP / NGAP (NAS signaling)",
      "NAS (Non-Access Stratum)",
      "IPsec / TLS 1.3 (NF security)",
      "JSON / OpenAPI 3.0 (5GC SBI)",
    ],
    platforms: [
      { name: "Huawei CME", context: "Configuration Management Element for core NEs" },
      { name: "U2020 / iManager", context: "Huawei unified NMS for packet core" },
      { name: "NetAct", context: "Nokia OSS for core network management" },
      { name: "Grafana", context: "KPI dashboards and alerting" },
      { name: "ELK Stack", context: "Log aggregation (Elasticsearch, Logstash, Kibana)" },
    ],
    acronyms: [
      { acronym: "S-NSSAI", expansion: "Single Network Slice Selection Assistance Information" },
      { acronym: "PDU", expansion: "Protocol Data Unit (session)" },
      { acronym: "DNN", expansion: "Data Network Name (APN equivalent in 5G)" },
      { acronym: "APN", expansion: "Access Point Name (4G)" },
      { acronym: "IMSI", expansion: "International Mobile Subscriber Identity" },
      { acronym: "SUPI", expansion: "Subscription Permanent Identifier (5G)" },
      { acronym: "SUCI", expansion: "Subscription Concealed Identifier (5G)" },
      { acronym: "TAC", expansion: "Tracking Area Code" },
      { acronym: "TAI", expansion: "Tracking Area Identity" },
      { acronym: "PLMN", expansion: "Public Land Mobile Network" },
      { acronym: "QFI", expansion: "QoS Flow Identifier" },
      { acronym: "5QI", expansion: "5G QoS Identifier" },
      { acronym: "NF", expansion: "Network Function" },
      { acronym: "SBA", expansion: "Service Based Architecture" },
      { acronym: "N2/N3/N4/N6", expansion: "5GC reference points (RAN-AMF/RAN-UPF/SMF-UPF/UPF-DN)" },
      { acronym: "S1/S5/S8/S11/SGi", expansion: "4G EPC interfaces" },
      { acronym: "UDG", expansion: "Unified Data Gateway" },
      { acronym: "DRA", expansion: "Diameter Routing Agent" },
      { acronym: "SPS", expansion: "Signaling Processing System" },
      { acronym: "EIR", expansion: "Equipment Identity Register" },
      { acronym: "SMSF", expansion: "SMS Function (5GC)" },
      { acronym: "UPCF", expansion: "User Plane Congestion Function" },
      { acronym: "S13", expansion: "Diameter interface (MME to EIR)" },
      { acronym: "MML", expansion: "Man-Machine Language (Huawei CLI)" },
    ],
    commonCommands: [
      "DSP ALMAF (Huawei - display active alarms)",
      "LST CELLOP (Huawei - list cell operational state)",
      "DSP NRDUCELLOP (Huawei - display NR DU cell)",
      "MOD CELLOP (Huawei - modify cell operational state)",
      "BLK / UBL (Huawei - block/unblock NE)",
      "DSP HEALTH (Huawei - display NE health)",
      "LST SCTPLNK (Huawei - list SCTP links)",
      "DSP SCTPLNK (Huawei - display SCTP link status)",
      "ADD S1IMEICFG (Huawei - add S1 IMEI config for EIR)",
      "LST S1IMEICFG (Huawei - list IMEI config)",
      "MOD UPCFCFG (Huawei - modify UPCF config)",
      "LST SMSCADDR (Huawei - list SMSC address)",
      "DSP LICENCE (Huawei - display licence status)",
      "ADD DNSTOSRVADDR (Huawei - add DNS to server address mapping)",
      "SET NR CELLALGOSWITCH (Huawei - set NR cell algorithm switch)",
    ],
    rainSpecific: [
      "rain 5G SA core",
      "rain 4G EPC",
      "rain VoLTE/VoNR platform",
      "PLMN structure: 65502 (MCC 655 MNC 02 - rain SA), 65538 (MCC 655 MNC 38)",
      "APN names: 4grain (4G data), 5grain (5G data), rain.ims (VoLTE IMS)",
      "SICAP EIR IMEI management",
      "Hepic/QXIP signaling trace",
      "Exomi policy control",
      "PortaOne VoIP platform",
      "DRA Diameter routing changes",
    ],
  },

  // ============================================================
  // RADIO NETWORK
  // ============================================================
  "Radio Network": {
    domainName: "Radio Access Network (RAN)",
    vendors: [
      { vendor: "Huawei", products: ["BBU5900", "BBU5910", "AAU5613 (64T64R)", "AAU5639", "RRU3953", "RRU5304", "pRRU5936", "DBS3900", "DBS5900", "eAN3810A", "iManager M2000 / U2000", "MML CLI", "CME (LMT)"] },
      { vendor: "Nokia", products: ["AirScale BTS", "FSMF (Flexi System Module)", "FHIA (Flexi High-capacity Indoor Antenna)", "ABIL (AirScale Base station Indoor LTE)", "ABIA (AirScale Base station Indoor Active)", "ASIK (AirScale System Module Indoor)", "NetAct", "PlanEditor", "CM Operations Manager", "Web Element Manager", "Task Management"] },
      { vendor: "Eltek / Delta", products: ["ETP rectifiers", "Fan controllers", "DCDU (DC Distribution Unit)"] },
      { vendor: "Ericsson", products: ["RBS 6000 series", "Baseband 6630", "AIR 6488 (mMIMO)", "Radio 4415/4422", "ENM (Ericsson Network Manager)"] },
      { vendor: "ZTE", products: ["BBU V3/V5", "AAU (Active Antenna Unit)", "RRU", "U31 NetNumen"] },
    ],
    networkElements: [
      "gNodeB (5G NR base station)",
      "eNodeB (LTE base station)",
      "en-gNB (E-UTRA-NR Dual Connectivity node)",
      "ng-eNB (eLTE connected to 5GC)",
      "BBU (Baseband Unit)",
      "RRU (Remote Radio Unit)",
      "AAU (Active Antenna Unit)",
      "pRRU (pico Remote Radio Unit)",
      "Antenna (passive/active)",
      "Tower / Mast / Pole",
      "DU (Distributed Unit - O-RAN)",
      "CU (Centralized Unit - O-RAN)",
      "RU (Radio Unit - O-RAN)",
      "UBBP (Universal Baseband Processing unit)",
      "ETP rectifier (power supply)",
      "DCDU (DC Distribution Unit)",
      "FSMF (Flexi System Module F - Nokia)",
      "E-band radio link (70/80 GHz)",
      "Smart Site equipment (fans, sensors)",
    ],
    protocols: [
      "5G NR (New Radio) - FR1 (sub-6 GHz) / FR2 (mmWave)",
      "LTE (FDD-LTE, TDD-LTE)",
      "DSS (Dynamic Spectrum Sharing)",
      "EN-DC (E-UTRA-NR Dual Connectivity)",
      "NR-DC (NR Dual Connectivity)",
      "NSA (Non-Standalone) / SA (Standalone)",
      "X2 interface (eNB-eNB)",
      "Xn interface (gNB-gNB)",
      "F1 interface (CU-DU)",
      "eCPRI / CPRI (fronthaul)",
      "MIMO (2x2, 4x4, 8x8, Massive MIMO 32T32R, 64T64R)",
      "Beamforming (analog, digital, hybrid)",
      "Carrier Aggregation (intra-band, inter-band)",
      "VoLTE / VoNR / EPS Fallback",
      "E-band (70/80 GHz backhaul)",
      "NB-IoT (Narrowband IoT)",
      "eMBB (enhanced Mobile Broadband)",
    ],
    platforms: [
      { name: "U2000 / U2020 (iManager)", context: "Huawei RAN NMS" },
      { name: "NetAct", context: "Nokia RAN OSS" },
      { name: "ENM", context: "Ericsson RAN management" },
      { name: "PCI planner", context: "Physical Cell ID planning tool" },
      { name: "Atoll / TEMS / iBwave", context: "RF planning and optimization tools" },
      { name: "CM Operations Manager (Nokia)", context: "Configuration and software management for Nokia RAN" },
      { name: "Web Element Manager (Nokia)", context: "Web-based element management for Nokia BTS" },
      { name: "OpenPalette", context: "Huawei PaaS platform for RAN cloud operations" },
      { name: "GBase", context: "Huawei distributed database for RAN analytics" },
      { name: "pdm-cli", context: "Huawei patch deployment manager CLI tool" },
    ],
    acronyms: [
      { acronym: "PCI", expansion: "Physical Cell Identity" },
      { acronym: "PRACH", expansion: "Physical Random Access Channel" },
      { acronym: "SSB", expansion: "Synchronization Signal Block (5G NR)" },
      { acronym: "RSRP", expansion: "Reference Signal Received Power" },
      { acronym: "RSRQ", expansion: "Reference Signal Received Quality" },
      { acronym: "SINR", expansion: "Signal to Interference plus Noise Ratio" },
      { acronym: "SON", expansion: "Self-Organizing Network" },
      { acronym: "ANR", expansion: "Automatic Neighbor Relations" },
      { acronym: "MLB", expansion: "Mobility Load Balancing" },
      { acronym: "MRO", expansion: "Mobility Robustness Optimization" },
      { acronym: "RET", expansion: "Remote Electrical Tilt" },
      { acronym: "MIMO", expansion: "Multiple Input Multiple Output" },
      { acronym: "CA", expansion: "Carrier Aggregation" },
      { acronym: "TAC", expansion: "Tracking Area Code" },
      { acronym: "EARFCN", expansion: "E-UTRA Absolute Radio Frequency Channel Number" },
      { acronym: "NR-ARFCN", expansion: "NR Absolute Radio Frequency Channel Number" },
      { acronym: "KPI", expansion: "Key Performance Indicator" },
      { acronym: "RRC", expansion: "Radio Resource Control" },
      { acronym: "PDCCH", expansion: "Physical Downlink Control Channel" },
      { acronym: "PDSCH", expansion: "Physical Downlink Shared Channel" },
      { acronym: "UBBP", expansion: "Universal Baseband Processing unit" },
      { acronym: "ETP", expansion: "Energy Technology Products (rectifier)" },
      { acronym: "DCDU", expansion: "DC Distribution Unit" },
      { acronym: "FSMF", expansion: "Flexi System Module F (Nokia)" },
      { acronym: "NB-IoT", expansion: "Narrowband Internet of Things" },
      { acronym: "eMBB", expansion: "enhanced Mobile Broadband" },
      { acronym: "UME", expansion: "Unified Management Element (Huawei U2000)" },
    ],
    commonCommands: [
      "LST CELL (Huawei - list cells)",
      "DSP CELLOP (Huawei - display cell operational state)",
      "MOD CELLOP (Huawei - modify cell state)",
      "BLK CELL / UBL CELL (Huawei - block/unblock cell)",
      "LST ENODEBFUNCTION (Huawei - list eNodeB function)",
      "LST GNODEBFUNCTION (Huawei - list gNodeB function)",
      "DSP ALMAF (Huawei - display active alarms)",
      "ACK ALM (Huawei - acknowledge alarm)",
      "RST BRDTYPE (Huawei - reset board)",
      "pdm-cli --install (Huawei - install patch via CLI)",
      "pdm-cli --query (Huawei - query patch status)",
      "LST ALMAF (Huawei - list active alarm filter)",
      "display patch-information (Huawei - show software patches)",
      "LST NRDUCELLOP (Huawei - list NR DU cell operational state)",
      "SET NR CELLALGOSWITCH (Huawei - set NR cell algorithm)",
    ],
    rainSpecific: [
      "4G / 5G Site Maintenance on a live site",
      "4G / 5G Site Maintenance on a Non-Live",
      "eNodeB License Loading",
      "RAN Optimization Change",
      "Huawei Parameter Change (non service affecting)",
      "Nokia Parameter Change (non service affecting)",
      "DSS Camera Feed monitoring",
      "Site Reset",
      "Site region codes: SGC (Southern Gauteng Central), SGS (Southern Gauteng South), WES (Western Cape), KZN (KwaZulu-Natal), NGA (North Gauteng A), EAS (Eastern Cape), CEN (Central), MPU (Mpumalanga), LIM (Limpopo)",
      "UME V16.20.31 / V16.22.30 software upgrades",
      "Nokia CM Operations Manager workflows",
      "E-band link commissioning",
      "BBU patching (pdm-cli)",
      "FSMF hardware swaps",
    ],
  },

  // ============================================================
  // TRANSMISSION NETWORK
  // ============================================================
  "Transmission Network": {
    domainName: "Transmission / Transport Network",
    vendors: [
      { vendor: "Huawei", products: ["OptiX OSN 9800", "OptiX OSN 8800", "OptiX OSN 1800", "RTN 980", "RTN 950A", "RTN 380", "ATN 910C", "ATN 950D", "NCE-T (iMaster NCE-T)", "U2000 / iManager"] },
      { vendor: "Nokia", products: ["1830 PSS (Photonic Service Switch)", "1830 PSI-M", "7705 SAR", "9500 MPR (Microwave Packet Radio)", "NFM-P / NSP"] },
      { vendor: "Ericsson", products: ["MINI-LINK 6000 series", "Router 6000 series", "Transport SDN Controller"] },
      { vendor: "Ciena", products: ["6500 Packet-Optical", "Waveserver", "MCP (Manage Control Plan)"] },
      { vendor: "DFA (Dark Fibre Africa)", products: ["Dark fibre circuits", "Fibre handover points"] },
      { vendor: "WIOCC", products: ["International fibre connectivity", "Subsea cable landing"] },
    ],
    networkElements: [
      "OTN (Optical Transport Network) node",
      "DWDM mux/demux",
      "ROADM (Reconfigurable Optical Add-Drop Multiplexer)",
      "OLA (Optical Line Amplifier / EDFA)",
      "Microwave radio (IDU + ODU)",
      "CSR (Cell Site Router)",
      "ATN (Access Transport Node)",
      "Aggregation switch/router",
      "SDH/SONET ADM",
      "Fiber patch panel / ODF",
      "Media converter",
      "Hand hole (fibre access point)",
      "Joint / splice enclosure",
      "ODF (Optical Distribution Frame)",
    ],
    protocols: [
      "DWDM (Dense Wavelength Division Multiplexing)",
      "OTN (OTU2, OTU4, OTUCn)",
      "SDH (STM-1, STM-4, STM-16, STM-64)",
      "SONET (OC-3, OC-12, OC-48, OC-192)",
      "Ethernet (GE, 10GE, 25GE, 100GE, 400GE)",
      "MPLS-TP (Transport Profile)",
      "PTP / IEEE 1588v2 (Precision Time Protocol)",
      "SyncE (Synchronous Ethernet)",
      "ERPS / G.8032 (Ethernet Ring Protection)",
      "LAG / LACP (Link Aggregation)",
      "LLDP",
      "XPIC (Cross Polarization Interference Cancellation)",
      "ATPC (Automatic Transmit Power Control)",
      "Adaptive Modulation (AM)",
    ],
    platforms: [
      { name: "NCE-T (iMaster)", context: "Huawei transport network management" },
      { name: "U2000 / iManager", context: "Huawei unified NMS for transport" },
      { name: "NFM-P / NSP", context: "Nokia transport management and SDN" },
      { name: "OcularIP", context: "Transmission network visibility and IP management" },
      { name: "LibreNMS", context: "SNMP-based transport monitoring" },
    ],
    acronyms: [
      { acronym: "DWDM", expansion: "Dense Wavelength Division Multiplexing" },
      { acronym: "ROADM", expansion: "Reconfigurable Optical Add-Drop Multiplexer" },
      { acronym: "EDFA", expansion: "Erbium-Doped Fiber Amplifier" },
      { acronym: "OTN", expansion: "Optical Transport Network" },
      { acronym: "OTU", expansion: "Optical Transport Unit" },
      { acronym: "ODU", expansion: "Optical Data Unit" },
      { acronym: "OSNR", expansion: "Optical Signal-to-Noise Ratio" },
      { acronym: "BER", expansion: "Bit Error Rate" },
      { acronym: "FEC", expansion: "Forward Error Correction" },
      { acronym: "PTP", expansion: "Precision Time Protocol" },
      { acronym: "SyncE", expansion: "Synchronous Ethernet" },
      { acronym: "XPIC", expansion: "Cross Polarization Interference Cancellation" },
      { acronym: "ATPC", expansion: "Automatic Transmit Power Control" },
      { acronym: "IDU", expansion: "Indoor Unit (microwave)" },
      { acronym: "ODU", expansion: "Outdoor Unit (microwave)" },
      { acronym: "ODF", expansion: "Optical Distribution Frame" },
      { acronym: "ERPS", expansion: "Ethernet Ring Protection Switching" },
      { acronym: "LAG", expansion: "Link Aggregation Group" },
      { acronym: "DFA", expansion: "Dark Fibre Africa" },
      { acronym: "WIOCC", expansion: "West Indian Ocean Cable Company" },
    ],
    commonCommands: [
      "display board (Huawei - show board status)",
      "display alarm active (Huawei)",
      "display wavelength (Huawei - show DWDM channels)",
      "display eth-trunk (Huawei - show LAG)",
      "display clock source (Huawei - show timing)",
      "display optical-power (Huawei - show optical levels)",
      "display interface (Huawei - show port status)",
    ],
    rainSpecific: [
      "Tx - CSR (Cell Site Router)",
      "Tx - Agg Link (Aggregation Link)",
      "Tx - ATN (Access Transport Node)",
      "Tx - OcularIP",
      "Tx - Site Maintenance",
      "New 5G site TX commission",
      "DFA (Dark Fibre Africa) circuit provisioning",
      "WIOCC international fibre",
      "Fibre migration (eband-to-lit, copper-to-fibre)",
      "Hand hole / joint maintenance",
      "CSR cutover procedures",
    ],
  },

  // ============================================================
  // CORE SECURITY
  // ============================================================
  "Core Security": {
    domainName: "Core / Network Security",
    vendors: [
      { vendor: "Fortinet", products: ["FortiGate (NGFW)", "FortiGate 100F/200F/600E/1000D", "FortiManager", "FortiAnalyzer", "FortiSwitch", "FortiAP", "FortiOS"] },
      { vendor: "Palo Alto", products: ["PA-series (PA-3200, PA-5200, PA-7000)", "Panorama", "PAN-OS", "Prisma Access"] },
      { vendor: "Huawei", products: ["USG6000V (Unified Security Gateway)", "HiSecEngine", "SecoManager", "Agile Controller"] },
      { vendor: "CheckPoint", products: ["Security Gateway", "SmartConsole", "Gaia OS"] },
      { vendor: "Cisco", products: ["ASA (Adaptive Security Appliance)", "Firepower", "ISE (Identity Services Engine)", "FTD (Firepower Threat Defense)"] },
    ],
    networkElements: [
      "Firewall (NGFW)",
      "IDS (Intrusion Detection System)",
      "IPS (Intrusion Prevention System)",
      "WAF (Web Application Firewall)",
      "VPN concentrator / gateway",
      "NAC (Network Access Control) appliance",
      "Proxy server (forward/reverse)",
      "Load balancer (F5, HAProxy, Cloudflare)",
      "DDoS mitigation appliance",
    ],
    protocols: [
      "IPsec (IKEv1, IKEv2, ESP, AH)",
      "SSL/TLS (1.2, 1.3)",
      "RADIUS / TACACS+ (AAA)",
      "802.1X (port-based NAC)",
      "SAML / OAuth 2.0 / OIDC",
      "LDAP / Active Directory",
      "Syslog / CEF (Common Event Format)",
      "SNMP (v3 only for security)",
      "SSH / SCP / SFTP",
    ],
    platforms: [
      { name: "Cloudflare", context: "DNS, WAF, DDoS protection, SSL/TLS, Zero Trust" },
      { name: "FortiManager", context: "Centralized firewall management" },
      { name: "Panorama", context: "Palo Alto centralized management" },
      { name: "ISE (Cisco)", context: "Network access control and policy" },
    ],
    acronyms: [
      { acronym: "NGFW", expansion: "Next-Generation Firewall" },
      { acronym: "NAC", expansion: "Network Access Control" },
      { acronym: "IDS", expansion: "Intrusion Detection System" },
      { acronym: "IPS", expansion: "Intrusion Prevention System" },
      { acronym: "WAF", expansion: "Web Application Firewall" },
      { acronym: "VPN", expansion: "Virtual Private Network" },
      { acronym: "PKI", expansion: "Public Key Infrastructure" },
      { acronym: "MFA", expansion: "Multi-Factor Authentication" },
      { acronym: "ACL", expansion: "Access Control List" },
      { acronym: "DMZ", expansion: "Demilitarized Zone" },
      { acronym: "UTM", expansion: "Unified Threat Management" },
      { acronym: "DLP", expansion: "Data Loss Prevention" },
      { acronym: "SSO", expansion: "Single Sign-On" },
    ],
    commonCommands: [
      "get system status (FortiGate)",
      "show running-config (ASA/FortiGate)",
      "diagnose sniffer packet (FortiGate - packet capture)",
      "get router info routing-table (FortiGate)",
      "show security policies (PAN-OS)",
      "show session info (PAN-OS)",
      "display firewall session table (Huawei USG)",
    ],
    rainSpecific: [
      "Firewall Rule Creation",
      "VPN Account Creation",
      "SSL Account Creation",
      "Cloudflare DNS/WAF changes",
      "FortiGate firewall zones (trust/untrust/dmz)",
      "VPN tunnel configurations",
      "SSL certificate renewals",
    ],
  },

  // ============================================================
  // SOFTWARE ENGINEERING
  // ============================================================
  "IT": {
    domainName: "Software Engineering / IT Development",
    vendors: [
      { vendor: "rain (internal)", products: ["rain Website", "askrain (customer support)", "rainMaker (CRM/operations)", "rainGO (mobile app)", "rainTalk (communication platform)", "Snowflake CRM (rain CRM - not data warehouse)", "Smartsub (subscriber management)", "Gemini (internal platform)", "OrB (rain operations platform)", "Thunderstorm (internal service)", "Precipitation (CI/CD deploy tool)", "ERICA (internal reporting)"] },
      { vendor: "GitLab", products: ["GitLab CI/CD Pipelines", "GitLab Runners", "Container Registry"] },
      { vendor: "GitHub", products: ["GitHub Actions", "GitHub Repositories"] },
      { vendor: "AWS", products: ["DMS (Database Migration Service)", "RDS", "S3", "EC2", "Lambda", "CloudWatch", "ECS/EKS"] },
    ],
    networkElements: [
      "Application server",
      "API gateway",
      "Database server (MySQL, PostgreSQL)",
      "Load balancer",
      "CDN edge node",
      "Container / Pod (Kubernetes)",
      "CI/CD runner",
    ],
    protocols: [
      "REST / HTTP(S)",
      "GraphQL",
      "gRPC",
      "WebSocket",
      "AMQP / RabbitMQ",
      "JDBC / ODBC",
      "OAuth 2.0 / JWT",
      "TLS 1.2 / 1.3",
    ],
    platforms: [
      { name: "GitLab Pipelines", context: "CI/CD automation and deployment" },
      { name: "n8n", context: "Workflow automation platform" },
      { name: "AWS DMS", context: "Database migration service" },
      { name: "Angular", context: "Frontend web framework (rain web apps)" },
      { name: "Java (Spring Boot)", context: "Backend API framework" },
      { name: "ArgoCD", context: "GitOps continuous delivery for Kubernetes" },
      { name: "SonarQube", context: "Code quality and security scanning" },
      { name: "Docker / Kubernetes", context: "Containerization and orchestration" },
      { name: "Camunda", context: "Workflow and process automation engine" },
      { name: "CockroachDB", context: "Distributed SQL database" },
      { name: "k8 Athena", context: "Kubernetes cluster (rain internal)" },
      { name: "Precipitation", context: "rain CI/CD deployment tool" },
    ],
    acronyms: [
      { acronym: "CI/CD", expansion: "Continuous Integration / Continuous Deployment" },
      { acronym: "API", expansion: "Application Programming Interface" },
      { acronym: "REST", expansion: "Representational State Transfer" },
      { acronym: "JWT", expansion: "JSON Web Token" },
      { acronym: "ORM", expansion: "Object-Relational Mapping" },
      { acronym: "CDN", expansion: "Content Delivery Network" },
      { acronym: "SPA", expansion: "Single Page Application" },
      { acronym: "SDK", expansion: "Software Development Kit" },
      { acronym: "DMS", expansion: "Database Migration Service" },
    ],
    commonCommands: [
      "git pull / push / merge",
      "npm install / npm run build",
      "docker build / docker-compose up",
      "kubectl get pods / kubectl rollout",
      "gitlab-runner exec",
      "mvn clean install (Java/Maven)",
      "ng build / ng serve (Angular)",
    ],
    rainSpecific: [
      "rain Website",
      "askrain",
      "rainMaker",
      "rainGO",
      "rainTalk",
      "SF Middleware (Salesforce integration)",
      "GitHub repos",
      "GitLab Pipelines",
      "n8n workflows",
      "AWS / DMS",
      "Web Site - Cosmetic Change Only",
      "Snowflake CRM (not Snowflake data warehouse)",
      "Smartsub (subscriber management)",
      "Gemini platform",
      "OrB operations platform",
      "Camunda workflows",
      "CockroachDB operations",
      "Thunderstorm service",
      "Precipitation (CI/CD deploy tool)",
      "ERICA reporting",
      "k8 Athena cluster",
    ],
  },

  // ============================================================
  // DEVOPS AND SYSTEMS (OSS AND BSS)
  // ============================================================
  "DevOps and Systems (OSS and BSS)": {
    domainName: "DevOps, OSS and BSS Systems",
    vendors: [
      { vendor: "Huawei", products: ["OceanStor (storage arrays)", "U2020 / iManager", "NCE (Network Cloud Engine)", "eSight", "HCS (Huawei Cloud Stack)", "ManageOne (cloud management)", "mAOS (Huawei Agile Controller OS)"] },
      { vendor: "Fortinet", products: ["FortiGate 100F/200F/600E/1000D (NGFW)", "FortiManager", "FortiAnalyzer"] },
      { vendor: "Nokia", products: ["NetAct (OSS)", "SAM (Service Aware Manager)"] },
      { vendor: "Grafana Labs", products: ["Grafana (dashboards)", "Loki (log aggregation)", "Mimir (metrics)", "Tempo (traces)"] },
      { vendor: "HashiCorp", products: ["Terraform", "Vault", "Consul"] },
      { vendor: "Red Hat", products: ["Ansible (automation)", "Ansible AWX/Tower"] },
    ],
    networkElements: [
      "NMS server (Network Management System)",
      "OSS platform",
      "BSS platform",
      "Storage array (SAN/NAS)",
      "Monitoring server",
      "CI/CD server",
      "Configuration management server",
      "API gateway",
    ],
    protocols: [
      "SNMP (v2c, v3)",
      "NETCONF / YANG",
      "REST API / GraphQL",
      "gNMI / gRPC",
      "Syslog / rsyslog",
      "Prometheus (exposition format)",
      "MQTT / AMQP",
      "S3 (object storage API)",
      "iSCSI / NFS / CIFS (storage protocols)",
    ],
    platforms: [
      { name: "Grafana", context: "Dashboards, alerting, and visualization" },
      { name: "Zabbix", context: "Infrastructure monitoring and alerting" },
      { name: "Gatus", context: "Health check and status page monitoring" },
      { name: "Skylight", context: "Service assurance and quality monitoring" },
      { name: "ORB", context: "rain OSS platform" },
      { name: "U2020 / iManager", context: "Huawei unified network management" },
      { name: "NetAct", context: "Nokia network management (OSS)" },
      { name: "NCE (Network Cloud Engine)", context: "Huawei intent-driven network management" },
      { name: "Nexus", context: "Artifact/repository manager" },
      { name: "Snowflake", context: "Cloud data warehouse (used as OSS data layer)" },
      { name: "Apigee", context: "API gateway, rate limiting, analytics" },
      { name: "Cloudflare", context: "DNS, WAF, DDoS protection, SSL/TLS" },
      { name: "n8n", context: "Workflow automation" },
      { name: "GitLab", context: "Source control, CI/CD pipelines" },
      { name: "ArgoCD", context: "GitOps / Kubernetes deployments" },
      { name: "Ansible", context: "Configuration management and playbooks" },
      { name: "SonarQube", context: "Static analysis, code coverage, security scanning" },
      { name: "Yopass", context: "Secret sharing / encrypted links" },
      { name: "Ceph", context: "Distributed storage (RADOS, RBD, CephFS)" },
      { name: "Percona", context: "MySQL/PostgreSQL clusters, XtraBackup, PXC" },
      { name: "OceanStor", context: "Huawei enterprise storage (LUN, replication, snapshots)" },
      { name: "HCS (Huawei Cloud Stack)", context: "Private cloud infrastructure platform" },
      { name: "ManageOne", context: "Huawei unified cloud management" },
      { name: "FreeScout", context: "Open-source helpdesk / ticketing system" },
      { name: "Puppet", context: "Infrastructure configuration management" },
      { name: "ELK Stack", context: "Elasticsearch, Logstash, Kibana (log management)" },
      { name: "CockroachDB", context: "Distributed SQL database" },
      { name: "Camunda", context: "Workflow and process automation engine" },
      { name: "OSMU", context: "rain OSS Monitoring Utility" },
    ],
    acronyms: [
      { acronym: "NMS", expansion: "Network Management System" },
      { acronym: "OSS", expansion: "Operations Support System" },
      { acronym: "BSS", expansion: "Business Support System" },
      { acronym: "LUN", expansion: "Logical Unit Number (storage)" },
      { acronym: "RAID", expansion: "Redundant Array of Independent Disks" },
      { acronym: "IPAM", expansion: "IP Address Management" },
      { acronym: "DCIM", expansion: "Data Center Infrastructure Management" },
      { acronym: "SLA", expansion: "Service Level Agreement" },
      { acronym: "CMDB", expansion: "Configuration Management Database" },
      { acronym: "ITSM", expansion: "IT Service Management" },
      { acronym: "GitOps", expansion: "Git-based Operations (infrastructure as code)" },
      { acronym: "HCS", expansion: "Huawei Cloud Stack" },
      { acronym: "mAOS", expansion: "Huawei Agile Controller OS" },
      { acronym: "OSMU", expansion: "OSS Monitoring Utility (rain)" },
      { acronym: "ELK", expansion: "Elasticsearch, Logstash, Kibana" },
    ],
    commonCommands: [
      "ansible-playbook site.yml",
      "kubectl get pods -n <namespace>",
      "argocd app sync <app>",
      "docker-compose up -d",
      "ceph -s (Ceph cluster status)",
      "rados lspools (Ceph pool list)",
      "gitlab-ci.yml pipeline triggers",
      "terraform plan / terraform apply",
    ],
    rainSpecific: [
      "OSS - Grafana",
      "OSS - ORB",
      "OSS - U2020",
      "OSS - NetAct",
      "OSS - Nexus",
      "OSS - NCE",
      "OSS - OcularIP",
      "OSS - Snowflake",
      "OSS - RICA Portal",
      "OcularIP Maintenance",
      "OSS Optimization",
      "Systems Maintenance (non service affecting)",
      "HCS (Huawei Cloud Stack) maintenance",
      "ManageOne platform upgrades",
      "FortiGate firewall rule changes",
      "Firewall zone naming (e.g., trust/untrust/dmz)",
      "FreeScout helpdesk",
      "Puppet configuration runs",
      "ELK stack maintenance",
      "CockroachDB cluster operations",
      "Camunda workflow deployments",
      "OSMU monitoring checks",
    ],
  },

  // ============================================================
  // BILLING AND REVENUE
  // ============================================================
  "Billing and Revenue - Charging/Revenue Management": {
    domainName: "Billing and Revenue / Charging Management",
    vendors: [
      { vendor: "Huawei", products: ["CBS (Convergent Billing System)", "OCS (Online Charging System)", "Billing Mediation Platform", "CBSF (CBS Frontend)"] },
      { vendor: "Axiom", products: ["Axiom Billing Platform"] },
      { vendor: "Comverse / Amdocs", products: ["Kenan (billing)", "CES (Charging Engine Server)"] },
      { vendor: "Full Circle (FC)", products: ["Full Circle Applications (rain billing portal)", "BillRun"] },
      { vendor: "Peach Payments", products: ["Peach Payments (payment gateway)"] },
      { vendor: "Payat", products: ["Payat (payment processing)"] },
      { vendor: "Zapper", products: ["Zapper (QR code payments)"] },
      { vendor: "Looker", products: ["Looker (BI/analytics dashboard)"] },
    ],
    networkElements: [
      "OCS (Online Charging System)",
      "OFCS (Offline Charging System)",
      "Mediation server",
      "Rating engine",
      "Product catalog server",
      "Revenue assurance platform",
      "Interconnect billing gateway",
      "RICA registration platform",
      "SIM management system",
    ],
    protocols: [
      "Diameter (Ro - online charging, Gy - online policy)",
      "Diameter (Rf - offline charging, Gz - offline policy)",
      "CDR (Call Detail Record) file formats",
      "TAP (Transferred Account Procedure - roaming)",
      "NRTRDE (Near Real Time Roaming Data Exchange)",
      "RAP (Returned Accounts Procedure)",
      "ASN.1 / XML (CDR encoding)",
      "SFTP / FTPS (CDR file transfer)",
    ],
    platforms: [
      { name: "CBS (Huawei)", context: "Convergent billing system" },
      { name: "Axiom", context: "Billing and revenue platform" },
      { name: "RICA Portal", context: "SIM registration and compliance" },
      { name: "Mediation Platform", context: "CDR processing and normalization" },
      { name: "Full Circle (FC)", context: "rain billing portal and applications" },
      { name: "Peach Payments", context: "Payment gateway integration" },
      { name: "Payat", context: "Payment processing platform" },
      { name: "Zapper", context: "QR code payment platform" },
      { name: "Looker", context: "BI/analytics dashboard for billing data" },
      { name: "BillRun", context: "Billing run processing engine" },
    ],
    acronyms: [
      { acronym: "OCS", expansion: "Online Charging System" },
      { acronym: "OFCS", expansion: "Offline Charging System" },
      { acronym: "CDR", expansion: "Call Detail Record" },
      { acronym: "UDR", expansion: "Usage Data Record" },
      { acronym: "TAP", expansion: "Transferred Account Procedure" },
      { acronym: "RICA", expansion: "Regulation of Interception of Communications Act" },
      { acronym: "WG8", expansion: "Workgroup 8 (billing suspension batch)" },
      { acronym: "WG24", expansion: "Workgroup 24 (billing suspension batch)" },
      { acronym: "WG48", expansion: "Workgroup 48 (billing suspension batch)" },
      { acronym: "CBS", expansion: "Convergent Billing System" },
      { acronym: "ARPU", expansion: "Average Revenue Per User" },
      { acronym: "MNP", expansion: "Mobile Number Portability" },
      { acronym: "MSISDN", expansion: "Mobile Station ISDN Number (phone number)" },
      { acronym: "SIM", expansion: "Subscriber Identity Module" },
      { acronym: "eSIM", expansion: "Embedded SIM" },
      { acronym: "FC", expansion: "Full Circle (rain billing portal)" },
      { acronym: "AU", expansion: "Active Users (product type)" },
      { acronym: "BNPL", expansion: "Buy Now Pay Later (product type)" },
    ],
    commonCommands: [
      "CBS balance query",
      "CDR file reconciliation",
      "Mediation platform health check",
      "OCS session count query",
      "Rating engine rule validation",
    ],
    rainSpecific: [
      "Billing - Axiom",
      "Billing - Loading bulk Credits",
      "Billing - Loading SIM Data",
      "Billing Intermittent Suspension - WG8",
      "Billing Intermittent Suspension - WG24",
      "Billing Intermittent Suspension - WG48",
      "Billing: Permanent Suspension",
      "BSS Optimization",
      "RICA Portal",
      "Full Circle (FC) Applications",
      "Peach Payments integration",
      "Payat / Zapper payment gateways",
      "Looker billing dashboards",
      "Product types: AU (Active Users), BNPL (Buy Now Pay Later), rainONE",
      "Channel partner onboarding",
      "BillRun processing",
    ],
  },

  // ============================================================
  // CYBER SECURITY
  // ============================================================
  "Cyber Security": {
    domainName: "Cyber Security (SOC / Security Operations)",
    vendors: [
      { vendor: "Fortinet", products: ["FortiSIEM", "FortiEDR", "FortiSOAR"] },
      { vendor: "CrowdStrike", products: ["Falcon (EDR/XDR)", "Falcon Insight", "Falcon Prevent"] },
      { vendor: "Tenable", products: ["Nessus (vulnerability scanner)", "Tenable.io", "Tenable.sc"] },
      { vendor: "Palo Alto", products: ["Cortex XDR", "Cortex XSOAR (SOAR)", "Unit 42 (threat intelligence)"] },
      { vendor: "Splunk", products: ["Splunk Enterprise Security (SIEM)", "Splunk SOAR"] },
      { vendor: "Microsoft", products: ["Sentinel (SIEM)", "Defender for Endpoint", "Entra ID (Azure AD)"] },
    ],
    networkElements: [
      "SIEM server",
      "SOC workstation",
      "EDR/XDR agent",
      "Vulnerability scanner",
      "Threat intelligence platform",
      "SOAR platform",
      "Honeypot / deception system",
      "Log collector / forwarder",
    ],
    protocols: [
      "Syslog / CEF / LEEF (log formats)",
      "STIX / TAXII (threat intelligence sharing)",
      "SCAP (Security Content Automation Protocol)",
      "CVE / CVSS (vulnerability scoring)",
      "MITRE ATT&CK (framework)",
      "SIGMA (detection rules)",
      "YARA (malware detection rules)",
      "OpenIOC (indicators of compromise)",
    ],
    platforms: [
      { name: "SIEM", context: "Security Information and Event Management" },
      { name: "SOC", context: "Security Operations Center" },
      { name: "SOAR", context: "Security Orchestration Automation and Response" },
      { name: "EDR/XDR", context: "Endpoint/Extended Detection and Response" },
    ],
    acronyms: [
      { acronym: "SIEM", expansion: "Security Information and Event Management" },
      { acronym: "SOC", expansion: "Security Operations Center" },
      { acronym: "SOAR", expansion: "Security Orchestration Automation and Response" },
      { acronym: "EDR", expansion: "Endpoint Detection and Response" },
      { acronym: "XDR", expansion: "Extended Detection and Response" },
      { acronym: "CVE", expansion: "Common Vulnerabilities and Exposures" },
      { acronym: "CVSS", expansion: "Common Vulnerability Scoring System" },
      { acronym: "PAM", expansion: "Privileged Access Management" },
      { acronym: "ZTA", expansion: "Zero Trust Architecture" },
      { acronym: "IOC", expansion: "Indicator of Compromise" },
      { acronym: "TTP", expansion: "Tactics, Techniques, and Procedures" },
      { acronym: "NIST", expansion: "National Institute of Standards and Technology" },
      { acronym: "ISO 27001", expansion: "Information Security Management System standard" },
      { acronym: "GDPR", expansion: "General Data Protection Regulation" },
      { acronym: "POPIA", expansion: "Protection of Personal Information Act (South Africa)" },
    ],
    commonCommands: [
      "Splunk: index=security sourcetype=firewall",
      "CrowdStrike: falcon sensor status check",
      "Nessus: scan policy configuration",
      "YARA rule scan",
      "IOC search across logs",
    ],
    rainSpecific: [
      "rain SOC operations",
      "rain security incident response",
      "Cloudflare WAF/DDoS",
    ],
  },

  // ============================================================
  // DATA ENGINEERING
  // ============================================================
  "Data Engineering": {
    domainName: "Data Engineering / Data Platform",
    vendors: [
      { vendor: "Snowflake", products: ["Snowflake Data Cloud", "Snowpipe (streaming ingest)", "Snowflake Tasks", "Snowflake Streams"] },
      { vendor: "Apache", products: ["Kafka", "Spark", "Airflow", "Flink", "Beam", "NiFi", "Hive", "Iceberg"] },
      { vendor: "Databricks", products: ["Lakehouse Platform", "Delta Lake", "MLflow", "Unity Catalog"] },
      { vendor: "dbt Labs", products: ["dbt Core", "dbt Cloud"] },
    ],
    networkElements: [
      "Data warehouse",
      "Data lake / lakehouse",
      "Kafka broker / cluster",
      "Spark cluster (driver + executors)",
      "Airflow scheduler / worker",
      "ETL/ELT server",
      "Feature store",
      "ML model serving endpoint",
    ],
    protocols: [
      "Kafka protocol (producer/consumer/streams)",
      "JDBC / ODBC (database connectivity)",
      "Arrow / Parquet / ORC / Avro (data formats)",
      "SQL (Snowflake SQL, SparkSQL, HiveQL)",
      "REST API (Airflow, Snowflake, dbt Cloud)",
      "S3 / GCS / ADLS (object storage)",
      "CDC (Change Data Capture - Debezium, Snowflake Streams)",
    ],
    platforms: [
      { name: "Snowflake", context: "Cloud data warehouse" },
      { name: "Kafka", context: "Distributed event streaming platform" },
      { name: "Spark", context: "Big data processing engine" },
      { name: "Airflow", context: "Workflow orchestration (DAG-based scheduling)" },
      { name: "dbt", context: "Data transformation framework (SQL-based)" },
      { name: "Great Expectations", context: "Data quality and validation" },
      { name: "Fivetran / Airbyte", context: "Data ingestion / ELT connectors" },
    ],
    acronyms: [
      { acronym: "ETL", expansion: "Extract Transform Load" },
      { acronym: "ELT", expansion: "Extract Load Transform" },
      { acronym: "CDC", expansion: "Change Data Capture" },
      { acronym: "DAG", expansion: "Directed Acyclic Graph (Airflow workflow)" },
      { acronym: "DWH", expansion: "Data Warehouse" },
      { acronym: "OLAP", expansion: "Online Analytical Processing" },
      { acronym: "OLTP", expansion: "Online Transaction Processing" },
      { acronym: "SCD", expansion: "Slowly Changing Dimension" },
      { acronym: "ML", expansion: "Machine Learning" },
      { acronym: "MLOps", expansion: "Machine Learning Operations" },
      { acronym: "CI/CD", expansion: "Continuous Integration / Continuous Deployment (for data pipelines)" },
    ],
    commonCommands: [
      "airflow dags list / airflow tasks run",
      "spark-submit --master yarn",
      "kafka-topics.sh --create / --describe",
      "kafka-consumer-groups.sh --describe",
      "snowsql -q 'SELECT ...'",
      "dbt run / dbt test / dbt build",
    ],
    rainSpecific: [
      "OSS - Snowflake (rain data warehouse)",
      "rain data pipelines",
      "KPI/metrics data processing",
      "CDR data pipeline",
    ],
  },

  // ============================================================
  // DIGITAL ADVERTISING
  // ============================================================
  "Digital Advertising": {
    domainName: "Digital Advertising",
    vendors: [
      { vendor: "Google", products: ["Google Ads", "Google Ad Manager", "Google Analytics (GA4)", "Campaign Manager 360", "DV360 (Display & Video 360)"] },
      { vendor: "Meta", products: ["Meta Ads Manager", "Meta Business Suite", "Facebook Pixel", "Conversions API"] },
      { vendor: "The Trade Desk", products: ["TTD DSP Platform"] },
    ],
    networkElements: [
      "Ad server",
      "DSP (Demand-Side Platform)",
      "SSP (Supply-Side Platform)",
      "DMP (Data Management Platform)",
      "CDP (Customer Data Platform)",
      "Tag manager",
      "Attribution platform",
    ],
    protocols: [
      "OpenRTB (Real-Time Bidding)",
      "VAST / VPAID (video ad serving)",
      "Google Tag Manager (GTM)",
      "Server-side tagging",
      "Conversion tracking pixel / postback",
      "S2S (Server-to-Server) integration",
    ],
    platforms: [
      { name: "Google Ads", context: "Paid search and display advertising" },
      { name: "Meta Ads", context: "Social media advertising" },
      { name: "GA4 (Google Analytics)", context: "Web analytics and attribution" },
      { name: "GTM (Google Tag Manager)", context: "Tag and tracking management" },
    ],
    acronyms: [
      { acronym: "DSP", expansion: "Demand-Side Platform" },
      { acronym: "SSP", expansion: "Supply-Side Platform" },
      { acronym: "DMP", expansion: "Data Management Platform" },
      { acronym: "CDP", expansion: "Customer Data Platform" },
      { acronym: "CPC", expansion: "Cost Per Click" },
      { acronym: "CPM", expansion: "Cost Per Mille (thousand impressions)" },
      { acronym: "CPA", expansion: "Cost Per Acquisition" },
      { acronym: "ROAS", expansion: "Return On Ad Spend" },
      { acronym: "CTR", expansion: "Click-Through Rate" },
      { acronym: "RTB", expansion: "Real-Time Bidding" },
      { acronym: "GDPR", expansion: "General Data Protection Regulation" },
      { acronym: "POPIA", expansion: "Protection of Personal Information Act" },
    ],
    commonCommands: [],
    rainSpecific: [
      "rain digital campaigns",
      "rain brand advertising",
    ],
  },

};

// --- Formatter Function ---

/**
 * Formats the terminology data for a given domain into a compact, token-efficient
 * text block suitable for injection into the AI system prompt.
 *
 * Only the selected domain's terminology is returned (not all domains),
 * keeping prompt size minimal (~300-500 tokens per domain).
 *
 * @param domainKey - The domain key from mapCategoryToDomainKey()
 * @returns Formatted terminology string, or "" if domain not found
 */
export function formatTerminologyForPrompt(domainKey: string): string {
  const terminology = DOMAIN_TERMINOLOGY[domainKey];
  if (!terminology) return "";

  const sections: string[] = [
    `\nTELECOM TERMINOLOGY REFERENCE — ${terminology.domainName}`,
    `${"─".repeat(60)}`,
    `Use this reference to recognize vendor-specific terms, product names, protocols, and acronyms in the MOP document. When these terms appear, evaluate them in their correct technical context.\n`,
  ];

  // Vendors & Products
  if (terminology.vendors.length > 0) {
    sections.push("VENDORS & PRODUCTS:");
    for (const v of terminology.vendors) {
      sections.push(`  ${v.vendor}: ${v.products.join(", ")}`);
    }
    sections.push("");
  }

  // Network Elements
  if (terminology.networkElements.length > 0) {
    sections.push(`NETWORK ELEMENTS: ${terminology.networkElements.join(", ")}`);
    sections.push("");
  }

  // Protocols
  if (terminology.protocols.length > 0) {
    sections.push(`PROTOCOLS & STANDARDS: ${terminology.protocols.join(", ")}`);
    sections.push("");
  }

  // Platforms & Tools
  if (terminology.platforms.length > 0) {
    sections.push("PLATFORMS & TOOLS:");
    for (const p of terminology.platforms) {
      sections.push(`  ${p.name} — ${p.context}`);
    }
    sections.push("");
  }

  // Acronyms
  if (terminology.acronyms.length > 0) {
    sections.push("KEY ACRONYMS:");
    for (const a of terminology.acronyms) {
      sections.push(`  ${a.acronym} = ${a.expansion}`);
    }
    sections.push("");
  }

  // Common CLI Commands
  if (terminology.commonCommands.length > 0) {
    sections.push(`COMMON CLI COMMANDS: ${terminology.commonCommands.join(" | ")}`);
    sections.push("");
  }

  // rain-specific systems
  if (terminology.rainSpecific.length > 0) {
    sections.push(`RAIN-SPECIFIC SYSTEMS & CHANGES: ${terminology.rainSpecific.join(", ")}`);
    sections.push("");
  }

  return sections.join("\n");
}
