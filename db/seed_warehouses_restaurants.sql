-- Seed Real Warehouse & Restaurant Data
-- ========================================

-- Insert all warehouses
INSERT INTO warehouses (id, name, state, address, lat, lng) VALUES
('WH001', 'Uttam Nagar WH', 'Delhi', '84-85, Shiv Vihar, Vikas Nagar, Uttam Nagar, New Delhi - 110059', 28.6250, 77.0441),
('WH002', 'AZADPUR CC', 'Delhi', 'Ground Floor, No 25, Suranj Nagar, Azadpur, New Delhi - 110033', 28.7159, 77.1709),
('WH003', 'DEVLI CC', 'Delhi', 'No. A - 166, Sardare Market, Devli Road, Khanpur, New Delhi - 11080', 28.5147, 77.2341),
('WH004', 'MAYUR VIHAR CC', 'Delhi', 'Shop No 4, Hari Singh Market, Kotla Main Road, Mayur Vihar East Delhi, Delhi 110091', 28.6019, 77.2982),
('WH005', 'Jhandewalan CC', 'Delhi', 'E4/2, Ground Floor Jhandewalan Extn, New Delhi - 110055', 28.6441, 77.1995),
('WH006', 'GURUGRAM CC', 'Haryana', 'H. No. 906A/2, Ground Floor, Acharyapuri, Gurugram, Haryana-122001', 28.4595, 77.0266),
('WH007', 'Sonipat CC', 'Haryana', 'Galli No. 6, Shubham Garden, Jeevan Vihar Extn. Sonipath, Haryana', 28.9931, 77.0178),
('WH008', 'Faridabad', 'Haryana', 'House no 246, Street No 14, Near KD Public School, Ballabgarh, Faridabad 121004', 28.3400, 77.3300),
('WH009', 'Karnal', 'Haryana', 'No. 6, Footi Taravdi, Opp Kali Mata Temple, Karnal, Haryana', 29.6857, 76.9907),
('WH010', 'Bengaluru - Gunduru', 'Karnataka', 'Syno 61/P56, Gunduru Village, Bangalore - 560049', 13.0645, 77.7280),
('WH011', 'Bengaluru - Hegganahalli', 'Karnataka', '40/2, Om Shakti Temple Road, Hegganahalli Cross, Bangalore-560091', 12.9926, 77.5186),
('WH012', 'Bengaluru - Devarchikkanahalli', 'Karnataka', '#18/3,2, Devarchikkanahalli Village, Bangalore - 560076', 12.8906, 77.6251),
('WH013', 'Kolkata - Kastopur', 'Kolkata', 'Ganesh Apart, BC 102, Anurupapally, PO Prafulla Kanan, Baguiati - 700101', 22.5950, 88.4281),
('WH014', 'Kandivali CC', 'Maharashtra', 'Gr. Floor, Ganesh Nagar Welfare Society, Link Road, Kandivali West, Mumbai-400067', 19.2045, 72.8376),
('WH015', 'Thane CC', 'Maharashtra', 'Gr. Floor, 5 Ekar Kothari Compound, Chitalsar Manpada, Thane West 400610', 19.2312, 72.9723),
('WH016', 'Sewri CC', 'Maharashtra', 'Godown No1, Gr. Floor, Jawahar Compound, Sewri, Mumbai - 100015', 19.0016, 72.8559),
('WH017', 'Pune WH', 'Maharashtra', 'Godown No 8, Gr. Floor, Nandai Industrial, Ambegaon Budruk, Pune - 411046', 18.4523, 73.8375),
('WH018', 'Vasai CC', 'Maharashtra', 'Ground Floor, Pooja Apartment, Evershine City Road, Vasai East-401208', 19.3872, 72.8647),
('WH019', 'Gansoli CC', 'Maharashtra', 'Morya House, House No 690/01, Mahape, Navi Mumbai - 400710', 19.1081, 73.0116),
('WH020', 'Andheri CC', 'Maharashtra', 'Bhaidas Bhuta Chawl, Nagardas Road, Andheri East, Mumbai-400069', 19.1171, 72.8601),
('WH021', 'PCMC CC', 'Maharashtra', 'Surve No. 12, Hissa No. 10, Village Thergaon, PCMC, Pune', 18.6015, 73.7644),
('WH022', 'Ambernath', 'Maharashtra', 'Nr. J P Symphony Bldg, Gaikawad Pada, Old Ambernath Village, Thane', 19.1864, 73.1923),
('WH023', 'Mohali', 'Punjab', 'Shop No 11, Village Behlopur, Hadbast No 23, Tehsil Mohali, Punjab', 30.7046, 76.7179),
('WH024', 'Amritsar', 'Punjab', 'Street no 2, Aman Avenue, Majitha Road Amritsar, Punjab 143001', 31.6340, 74.8723),
('WH025', 'Jalandhar', 'Punjab', 'House No 907, Guru Arjan Dev Nagar Basti, Jalandhar, Punjab 144001', 31.3260, 75.5762),
('WH026', 'Ludhiana', 'Punjab', 'Shop No 1032, Street No 10, Raju Colony, Ludhiana, Punjab', 30.9010, 75.8573),
('WH027', 'Hyderabad', 'Telangana', 'Railside Warehouse Complex, Moosapet, Hyderabad, Telangana-500018', 17.4644, 78.4239),
('WH028', 'Ghaziabad CC', 'UP', 'Shop no. 7A/147, Sector 7A, Siddharth Vihar, Ghaziabad, UP - 201009', 28.6477, 77.4294),
('WH029', 'Agra', 'UP', 'Gala No - Agra HIG - 447, Sector - 16, Sikandara, Agra', 27.2023, 77.9405),
('WH030', 'Noida', 'UP', 'Shop No. 63, Tugalpur, Greater Noida, UP - 201310', 28.4731, 77.5132),
('WH031', 'Kanpur', 'UP', 'Shop No 128/864, Y Block, Kidwai Nagar, Kanpur', 26.4312, 80.3406),
('WH032', 'Lucknow', 'UP', 'No 12, Devria Chinhat, Lucknow, UP 226028', 26.8856, 81.0416)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    state = EXCLUDED.state,
    address = EXCLUDED.address,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng;

-- Insert Top 30 Delhi Restaurants
INSERT INTO restaurants (id, name, area, city, lat, lng) VALUES
('R001', 'Indian Accent', 'The Lodhi', 'Delhi', 28.5918, 77.2382),
('R002', 'Bukhara', 'ITC Maurya', 'Delhi', 28.5971, 77.1737),
('R003', 'Dum Pukht', 'ITC Maurya', 'Delhi', 28.5971, 77.1737),
('R004', 'Megu', 'Leela Palace', 'Delhi', 28.5803, 77.1897),
('R005', 'Tamra Restaurant', 'Shangri-La', 'Delhi', 28.6210, 77.2182),
('R006', 'Raajsik - Indian Cuisine', 'Uttam Nagar', 'Delhi', 28.5257, 77.0985),
('R007', 'AMA Cafe', 'Majnu Ka Tila', 'Delhi', 28.7026, 77.2284),
('R008', 'Gulati Restaurant', 'Pandara Road', 'Delhi', 28.6078, 77.2301),
('R009', 'Olive Bar & Kitchen', 'Mehrauli', 'Delhi', 28.5258, 77.1841),
('R010', 'Burma Burma Restaurant', 'Saket', 'Delhi', 28.5283, 77.2188),
('R011', 'Shang Palace', 'Shangri-La', 'Delhi', 28.6210, 77.2182),
('R012', 'Kheer - Roseate House', 'Aerocity', 'Delhi', 28.5510, 77.1207),
('R013', 'Thyme Restaurant', 'Uttam Nagar', 'Delhi', 28.5256, 77.0984),
('R014', 'Lakhori', 'Old Delhi', 'Delhi', 28.6533, 77.2324),
('R015', 'Farzi Cafe', 'Connaught Place', 'Delhi', 28.6326, 77.2215),
('R016', 'Yeti - The Himalayan Kitchen', 'Connaught Place', 'Delhi', 28.6342, 77.2191),
('R017', 'Sidecar', 'Aurobindo Marg', 'Delhi', 28.5331, 77.2415),
('R018', 'Daryaganj Restaurant', 'Connaught Place', 'Delhi', 28.6301, 77.2171),
('R019', 'Leos Artisan Pizza', 'Hauz Khas', 'Delhi', 28.5586, 77.1638),
('R020', 'Punjab Grill', 'Connaught Place', 'Delhi', 28.6285, 77.2197),
('R021', 'PCO Bar', 'Vasant Vihar', 'Delhi', 28.5615, 77.1555),
('R022', 'Dakshin - Sheraton', 'Saket', 'Delhi', 28.5268, 77.2161),
('R023', 'Town Hall', 'Khan Market', 'Delhi', 28.6002, 77.2269),
('R024', 'Perch Wine & Coffee Bar', 'Khan Market', 'Delhi', 28.6000, 77.2263),
('R025', 'Diggin Cafe', 'Chanakyapuri', 'Delhi', 28.5952, 77.1978),
('R026', 'The Big Chill Cafe', 'Khan Market', 'Delhi', 28.6006, 77.2276),
('R027', 'Cafe Lota', 'Pragati Maidan', 'Delhi', 28.6136, 77.2425),
('R028', 'Kwality', 'Connaught Place', 'Delhi', 28.6300, 77.2171),
('R029', 'United Coffee House', 'Connaught Place', 'Delhi', 28.6324, 77.2214),
('R030', 'K3 - Food Theatre', 'Aerocity', 'Delhi', 28.5530, 77.1215)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    area = EXCLUDED.area,
    city = EXCLUDED.city,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng;

-- Verify
SELECT 'Warehouses inserted: ' || COUNT(*) FROM warehouses;
SELECT 'Restaurants inserted: ' || COUNT(*) FROM restaurants;
