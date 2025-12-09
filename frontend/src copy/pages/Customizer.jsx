import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSnapshot } from 'valtio';
import { useLocation, useNavigate } from 'react-router-dom';

import LogoControls from '../canvas/LogoControls';
import TextControls from '../canvas/TextControls';
import state from '../store';
import { downloadCanvasToImage, reader } from '../config/helpers';
import { EditorTabs, FilterTabs, DecalTypes, texturesLogos } from '../config/constants';
import { fadeAnimation, slideAnimation } from '../config/motion';
import { ColorPicker, CustomButton, FilePicker, TextureLogoPicker, Tab } from '../components';
import { designsAPI } from '../services/api';
import { getColorName } from '../utils/colorUtils';

const Customizer = () => {
  const snap = useSnapshot(state);
  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product;

  const [file, setFile] = useState('');
  const [saving, setSaving] = useState(false);

  const [activeEditorTab, setActiveEditorTab] = useState("");
  const [activeFilterTab, setActiveFilterTab] = useState({
    frontLogoShirt: true,
    backLogoShirt: true,
    frontTextShirt: true,
    backTextShirt: true,
    stylishShirt: false,
  })

  // Ensure intro is false when customizer loads (for routing compatibility)
  useEffect(() => {
    state.intro = false;
  }, []);

  // show tab content depending on the activeTab
  const generateTabContent = () => {
    switch (activeEditorTab) {
      case "colorpicker":
        return <ColorPicker />
      case "filepicker":
        return <FilePicker
          file={file}
          setFile={setFile}
          readFile={readFile}
        />
      case "logocontrols":
        return <LogoControls />;
      case "textcontrols":
        return <TextControls />;
      case "texturelogopicker":
        return (
          <TextureLogoPicker
            texturesLogos={texturesLogos}
            handleTextureLogoClick={handleTextureLogoClick}
          />
        );
      default:
        return null;
    }
  }

  const handleTextureLogoClick = (textureLogo) => {
    // update the state with the selected texture or logo
    if (textureLogo.type === "texture") {
      // update the state with the selected texture
      state.fullDecal = textureLogo.image;
    } else if (textureLogo.type === "frontLogo") {
      // update the state with the selected logo
      state.frontLogoDecal = textureLogo.image;
    } else if (textureLogo.type === "backLogo") {
      // update the state with the selected logo
      state.backLogoDecal = textureLogo.image
    }
  };
  

  const handleDecals = (type, result) => {
    const decalType = DecalTypes[type];

    state[decalType.stateProperty] = result;

    if(!activeFilterTab[decalType.filterTab]) {
      handleActiveFilterTab(decalType.filterTab)
    }
  }

  const handleActiveFilterTab = (tabName) => {
    switch (tabName) {
      case "frontLogoShirt":
          state.isFrontLogoTexture = !activeFilterTab[tabName];
        break;
      case "backLogoShirt":
          state.isBackLogoTexture = !activeFilterTab[tabName];
        break;
      case "frontTextShirt":
          state.isFrontText = !activeFilterTab[tabName];
        break;
      case "backTextShirt":
          state.isBackText = !activeFilterTab[tabName];
        break;
      case "stylishShirt":
          state.isFullTexture = !activeFilterTab[tabName];
        break;
        case "downloadShirt":
          downloadCanvasToImage();
        break;
      default:
        state.isFrontLogoTexture = true;
        state.isBackLogoTexture = true;
        state.isFrontText = true;
        state.isBackText = true;
        state.isFullTexture = false;
        break;
    }

    // after setting the state, activeFilterTab is updated
    setActiveFilterTab((prevState) => {
      return {
        ...prevState,
        [tabName]: !prevState[tabName]
      }
    })
  }

  const readFile = (type) => {
    reader(file)
      .then((result) => {
        handleDecals(type, result);
        setActiveEditorTab("");
      })
  }

  const handleSaveDesign = async () => {
    if (!product) {
      alert('No se ha seleccionado un producto');
      return;
    }

    setSaving(true);
    try {
      // Capture the current canvas as image
      const imageDataUrl = await new Promise((resolve) => {
        const canvas = document.querySelector('canvas');
        resolve(canvas.toDataURL('image/png'));
      });

      const designData = {
        productId: product.id,
        color: getColorName(state.color), // Convertir RGB a nombre de color
        transforms: {
          position: {
            x: state.frontLogoPosition[0],
            y: state.frontLogoPosition[1],
            z: state.frontLogoPosition[2]
          },
          rotation: { x: 0, y: 0, z: 0 },
          scale: {
            x: state.frontLogoScale,
            y: state.frontLogoScale,
            z: state.frontLogoScale
          },
        },
      };

      await designsAPI.create(designData);
      alert('Diseño guardado exitosamente');
      navigate('/my-designs');
    } catch (error) {
      console.error('Error saving design:', error);
      alert('Error al guardar el diseño');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {!snap.intro && (
        <>
          <motion.div
            key="custom"
            className="absolute top-0 left-0 z-10"
            {...slideAnimation('left')}
          >
            <div className="flex items-center min-h-screen">
              <div className="editortabs-container tabs">
                {EditorTabs.map((tab) => (
                  <Tab 
                    key={tab.name}
                    tab={tab}
                    handleClick={() => setActiveEditorTab(tab.name)}
                  />
                ))}

                {generateTabContent()}
              </div>
            </div>
          </motion.div>

          <motion.div
            className="absolute z-10 top-5 right-5 flex gap-3"
            {...fadeAnimation}
          >
            <CustomButton
              type="filled"
              title={saving ? "Guardando..." : "Guardar Diseño"}
              handleClick={handleSaveDesign}
              customStyles="w-fit px-4 py-2.5 font-bold text-sm bg-green-600 hover:bg-green-700"
            />
            <CustomButton
              type="filled"
              title="Volver"
              handleClick={() => navigate('/catalog')}
              customStyles="w-fit px-4 py-2.5 font-bold text-sm"
            />
          </motion.div>

          <motion.div
            className='filtertabs-container'
            {...slideAnimation("up")}
          >
            {FilterTabs.map((tab) => (
              <Tab
                key={tab.name}
                tab={tab}
                isFilterTab
                isActiveTab={activeFilterTab[tab.name]}
                handleClick={() => handleActiveFilterTab(tab.name)}
              />
            ))}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default Customizer
