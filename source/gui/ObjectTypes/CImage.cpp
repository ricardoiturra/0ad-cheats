/* Copyright (C) 2026 Wildfire Games.
 * This file is part of 0 A.D.
 *
 * 0 A.D. is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 *
 * 0 A.D. is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with 0 A.D.  If not, see <http://www.gnu.org/licenses/>.
 */

#include "precompiled.h"

#include "CImage.h"

#include "graphics/Canvas2D.h"
#include "graphics/TextureManager.h"
#include "gui/CGUI.h"
#include "ps/CStr.h"
#include "ps/VideoMode.h"
#include "renderer/Renderer.h"
#include "renderer/backend/IDevice.h"

#include <optional>

CImage::CImage(CGUI& pGUI)
	: IGUIObject(pGUI),
	  m_ShowActorPreview(this, "show_actor_preview"),
	  m_Sprite(this, "sprite")
{
}

void CImage::Draw(CCanvas2D& canvas)
{
	m_pGUI.DrawSprite(m_Sprite, canvas, GetActualSize(), m_VisibleArea);
	if (m_ShowActorPreview)
		if (const CTexturePtr texture = g_Renderer.GetActorPreviewTexture())
		{
			std::optional<CCanvas2D::ScopedScissor> scissor;
			if (m_VisibleArea)
				scissor.emplace(canvas, m_VisibleArea);
			const bool flipped = g_VideoMode.GetBackendDevice()->GetBackend() ==
				Renderer::Backend::Backend::VULKAN;
			const CRect source(0, flipped ? 0 : texture->GetHeight(), texture->GetWidth(),
				flipped ? texture->GetHeight() : 0);
			const CRect& bounds = GetActualSize();
			const CRect destination(bounds.left + 12, bounds.top + 11, bounds.right - 12, bounds.bottom - 11);
			canvas.DrawTexture(texture, destination, source,
				CColor(1, 1, 1, 1), CColor(0, 0, 0, 0), 0);
		}
}
