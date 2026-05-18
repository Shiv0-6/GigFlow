import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Lead from '../models/Lead';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated, sendError } from '../utils/response';
import { AppError } from '../middleware/errorHandler';
import { LeadFilters, LeadStatus, LeadSource, PaginationMeta } from '../types';
import { config } from '../config';

export const createLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.create({
      ...req.body,
      createdBy: req.user?.userId,
    });

    const populated = await lead.populate('createdBy', 'name email');
    sendCreated(res, { lead: populated }, 'Lead created successfully');
  } catch (error) {
    next(error);
  }
};

export const getLeads = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      page = 1,
      limit = config.pagination.defaultLimit,
      status,
      source,
      search,
      sort = 'latest',
    } = req.query as unknown as LeadFilters;

    const pageNum = Number(page);
    const limitNum = Math.min(Number(limit), config.pagination.maxLimit);
    const skip = (pageNum - 1) * limitNum;

    // Build filter object
    const filter: mongoose.FilterQuery<typeof Lead> = {};

    // Role-based: sales users only see their own leads
    if (req.user?.role === 'sales') {
      filter.createdBy = new mongoose.Types.ObjectId(req.user.userId);
    }

    if (status) filter.status = status as LeadStatus;
    if (source) filter.source = source as LeadSource;

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
      ];
    }

    const sortObj: Record<string, 1 | -1> = {
      createdAt: sort === 'latest' ? -1 : 1,
    };

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .lean(),
      Lead.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    const meta: PaginationMeta = {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    };

    sendSuccess(res, { leads }, 'Leads retrieved successfully', 200, meta);
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid lead ID', 400);
    }

    const lead = await Lead.findById(id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!lead) {
      throw new AppError('Lead not found', 404);
    }

    // Sales users can only view their own leads
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.userId
    ) {
      throw new AppError('Access denied', 403);
    }

    sendSuccess(res, { lead }, 'Lead retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid lead ID', 400);
    }

    const lead = await Lead.findById(id);
    if (!lead) {
      throw new AppError('Lead not found', 404);
    }

    // Sales users can only update their own leads
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.userId
    ) {
      throw new AppError('Access denied', 403);
    }

    const updated = await Lead.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    sendSuccess(res, { lead: updated }, 'Lead updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid lead ID', 400);
    }

    const lead = await Lead.findById(id);
    if (!lead) {
      throw new AppError('Lead not found', 404);
    }

    // Sales users can only delete their own leads
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.userId
    ) {
      throw new AppError('Access denied', 403);
    }

    await Lead.findByIdAndDelete(id);
    sendSuccess(res, null, 'Lead deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const exportLeadsCSV = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, source, search, sort = 'latest' } = req.query as unknown as LeadFilters;

    const filter: mongoose.FilterQuery<typeof Lead> = {};

    if (req.user?.role === 'sales') {
      filter.createdBy = new mongoose.Types.ObjectId(req.user.userId);
    }

    if (status) filter.status = status as LeadStatus;
    if (source) filter.source = source as LeadSource;
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const leads = await Lead.find(filter)
      .sort({ createdAt: sort === 'latest' ? -1 : 1 })
      .populate('createdBy', 'name')
      .lean();

    // Build CSV manually for reliability
    const headers = ['Name', 'Email', 'Phone', 'Company', 'Status', 'Source', 'Notes', 'Created By', 'Created At'];
    const rows = leads.map((lead) => [
      lead.name,
      lead.email,
      lead.phone || '',
      lead.company || '',
      lead.status,
      lead.source,
      (lead.notes || '').replace(/,/g, ';'),
      (lead.createdBy as any)?.name || '',
      new Date(lead.createdAt).toISOString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="leads-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

export const getLeadStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const matchStage: mongoose.FilterQuery<typeof Lead> = {};
    if (req.user?.role === 'sales') {
      matchStage.createdBy = new mongoose.Types.ObjectId(req.user.userId);
    }

    const [statusStats, sourceStats, total] = await Promise.all([
      Lead.aggregate([
        { $match: matchStage },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Lead.aggregate([
        { $match: matchStage },
        { $group: { _id: '$source', count: { $sum: 1 } } },
      ]),
      Lead.countDocuments(matchStage),
    ]);

    const stats = {
      total,
      byStatus: statusStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      bySource: sourceStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
    };

    sendSuccess(res, { stats }, 'Stats retrieved');
  } catch (error) {
    next(error);
  }
};
